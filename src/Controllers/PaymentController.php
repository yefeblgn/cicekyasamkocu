<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Auth;
use Iyzipay\Model\CheckoutFormInitialize;
use Iyzipay\Model\CheckoutForm;
use Iyzipay\Model\BasketItem;
use Iyzipay\Model\BasketItemType;
use Iyzipay\Model\Buyer;
use Iyzipay\Model\Address;
use Iyzipay\Model\PaymentGroup;
use Iyzipay\Request\CreateCheckoutFormInitializeRequest;
use Iyzipay\Request\RetrieveCheckoutFormRequest;

class PaymentController extends Controller {

    private $iyziOptions;
    
    public function __construct() {
        parent::__construct();
        Auth::protect('/login'); // Ödeme için giriş zorunlu

        // Iyzico SDK'yı yükle
        require_once BASE_PATH . '/vendor/autoload.php';

        // Iyzico ayarlarını config.php'den al
        $this->iyziOptions = new \Iyzipay\Options();
        $this->iyziOptions->setApiKey(IYZICO_API_KEY);
        $this->iyziOptions->setSecretKey(IYZICO_SECRET_KEY);
        $this->iyziOptions->setBaseUrl(IYZICO_BASE_URL);
    }

    /**
     * Ödeme işlemini başlatır (POST).
     * Sepet yerine "Hemen Al" (tek ürün) mantığıyla çalışır.
     */
    public function checkout() {
        $productId = (int) ($_POST['product_id'] ?? 0);
        if ($productId === 0) $this->redirect('/store');
        
        $productModel = $this->loadModel('Product');
        $product = $productModel->findById($productId);
        if (!$product) $this->redirect('/store');

        $user = Auth::user(); // Giriş yapmış kullanıcı bilgileri
        $orderModel = $this->loadModel('Order');

        // 1. 'pending' (beklemede) sipariş oluştur
        $cartItems = [['id' => $product['product_id'], 'price' => $product['price']]];
        $totalAmount = (float) $product['price'];
        
        $orderId = $orderModel->createPendingOrder(
            (int) $user['user_id'],
            $cartItems,
            $totalAmount,
            $user['first_name'] . ' ' . $user['last_name'],
            $user['email']
        );

        if (!$orderId) {
            $this->redirect('/store/product?id=' . $productId . '&error=order');
            return;
        }

        // 2. Iyzico Ödeme Formu İsteği Hazırla
        $request = new CreateCheckoutFormInitializeRequest();
        $request->setLocale(\Iyzipay\Model\Locale::TR);
        $request->setConversationId('CONV-' . $orderId); // Benzersiz bir ID
        $request->setPrice($totalAmount); // Sepet toplamı
        $request->setPaidPrice($totalAmount); // Ödenecek toplam
        $request->setCurrency(\Iyzipay\Model\Currency::TL);
        $request->setBasketId((string) $orderId); // Bizim DB'deki orderId
        $request->setPaymentGroup(PaymentGroup::PRODUCT);
        $request->setCallbackUrl(SITE_URL . '/payment/callback'); // Iyzico'nun döneceği URL
        
        // Alıcı Bilgileri
        $buyer = new Buyer();
        $buyer->setId((string) $user['user_id']);
        $buyer->setName($user['first_name']);
        $buyer->setSurname($user['last_name']);
        $buyer->setEmail($user['email']);
        $buyer->setIdentityNumber('11111111111'); // Zorunlu (gerçek TCKN alınmalı)
        $buyer->setRegistrationAddress("N/A"); // Zorunlu
        $buyer->setIp($_SERVER['REMOTE_ADDR']); // Zorunlu
        $buyer->setCity("Burdur"); // Zorunlu
        $buyer->setCountry("Turkey"); // Zorunlu
        $request->setBuyer($buyer);

        // Fatura ve Kargo Adresi (Dijital ürün için aynı olabilir)
        $address = new Address();
        $address->setContactName($user['first_name'] . ' ' . $user['last_name']);
        $address->setCity("Burdur");
        $address->setCountry("Turkey");
        $address->setAddress("N/A");
        $request->setShippingAddress($address);
        $request->setBillingAddress($address);

        // Sepet Kalemleri
        $basketItems = [];
        $item = new BasketItem();
        $item->setId((string) $product['product_id']);
        $item->setName($product['title']);
        $item->setCategory1("Dijital Ürün");
        $item->setItemType(BasketItemType::VIRTUAL); // VİRTUAL (dijital)
        $item->setPrice($totalAmount);
        $basketItems[0] = $item;
        
        $request->setBasketItems($basketItems);

        // 3. Isteği Gönder ve Formu Al
        $checkoutFormInitialize = CheckoutFormInitialize::create($request, $this->iyziOptions);

        if ($checkoutFormInitialize->getStatus() == 'success') {
            // Kullanıcıyı Iyzico ödeme formuna yönlendirecek HTML'i bas
            $this->render('payment/iyzico_form', [
                'title' => 'Ödemeye Yönlendiriliyorsunuz...',
                'iyzicoContent' => $checkoutFormInitialize->getCheckoutFormContent()
            ], null); // 'null' layout (header/footer olmadan)
        } else {
            // Iyzico'dan hata
            $this->redirect('/store/product?id=' . $productId . '&error=iyzico');
        }
    }

    /**
     * Iyzico'dan gelen yanıtı (callback) işler (POST).
     */
    public function callback() {
        $token = $_POST['token'] ?? null;
        if ($token === null) {
            $this->redirect('/'); // Token yoksa anasayfa
            return;
        }

        $request = new RetrieveCheckoutFormRequest();
        $request->setLocale(\Iyzipay\Model\Locale::TR);
        $request->setConversationId('CONV-CALLBACK'); // Bu önemli değil
        $request->setToken($token);

        $checkoutForm = CheckoutForm::retrieve($request, $this->iyziOptions);
        
        $orderId = (int) $checkoutForm->getBasketId();
        $orderModel = $this->loadModel('Order');
        
        if ($checkoutForm->getPaymentStatus() == 'SUCCESS') {
            // ÖDEME BAŞARILI
            
            // 1. Sipariş durumunu 'completed' yap
            $orderModel->updateOrderStatus($orderId, 'completed', $checkoutForm->getPaymentId());
            
            // 2. Kullanıcıya ürün erişim hakkı ver (user_purchases)
            $orderModel->grantPurchaseAccess($orderId);
            
            // 3. Order confirmation email gönder
            try {
                $order = $orderModel->findById($orderId);
                if ($order) {
                    $emailService = new \App\Services\EmailService();
                    
                    // Sipariş kalemlerini ve ürün bilgilerini al
                    $orderItems = $orderModel->getOrderItems($orderId);
                    $productModel = $this->loadModel('Product');
                    
                    $items = [];
                    foreach ($orderItems as $item) {
                        $product = $productModel->findById((int)$item['product_id']);
                        if ($product) {
                            $items[] = [
                                'title' => $product['title'],
                                'type' => $product['type'],
                                'price' => $item['price_at_purchase']
                            ];
                        }
                    }
                    
                    // Sipariş detaylarını hazırla
                    $orderDetails = [
                        'order_id' => $orderId,
                        'items' => $items,
                        'total' => $order['total_amount']
                    ];
                    
                    $emailService->sendOrderConfirmationEmail(
                        $order['customer_email'],
                        $order['customer_name'],
                        $orderDetails
                    );
                }
            } catch (\Exception $e) {
                // Email gönderimi başarısız olsa bile sipariş tamamlanır
                error_log('Order confirmation email failed for Order #' . $orderId . ': ' . $e->getMessage());
            }
            
            // 4. Başarı sayfasına (Kütüphane) yönlendir
            $this->redirect('/account/library?payment=success');
            
        } else {
            // ÖDEME BAŞARISIZ
            
            // 1. Sipariş durumunu 'failed' yap
            $orderModel->updateOrderStatus($orderId, 'failed', $checkoutForm->getPaymentId());
            
            // 2. Başarısız sayfasına (Mağaza) yönlendir
            $this->redirect('/store?payment=failed');
        }
    }
}