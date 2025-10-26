<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;

class StoreController extends Controller {

    private $productModel;

    public function __construct() {
        parent::__construct();
        $this->productModel = $this->loadModel('Product');
    }

    /**
     * Ana Mağaza sayfasını (ücretli ürünler) listeler.
     */
    public function index() {
        $products = $this->productModel->getPublishedProducts();
        $this->render('store', ['title' => 'Mağaza', 'products' => $products], 'main');
    }

    /**
     * Tekil ürün detay sayfasını gösterir.
     */
    public function product() {
        $id = (int) ($_GET['id'] ?? 0);
        $product = $this->productModel->findById($id);

        if (!$product || !$product['is_published']) {
            // Ürün yoksa veya yayında değilse 404 göster (veya anasayfaya yolla)
            // Router'daki notFound() metodunu burada çağıramayız,
            // o yüzden 404 view'ini render edelim:
            http_response_code(404);
            $this->render('errors/404', ['title' => 'Ürün Bulunamadı'], 'main');
            return;
        }

        $this->render('product_detail', ['title' => $product['title'], 'product' => $product], 'main');
    }

    /**
     * Demo videoları listeler.
     */
    public function demoVideos() {
        $videos = $this->productModel->getDemoProducts('video');
        $this->render('demo_videos', ['title' => 'Demo Videolar', 'videos' => $videos], 'main');
    }

    /**
     * Demo e-kitapları listeler.
     */
    public function demoEbooks() {
        $ebooks = $this->productModel->getDemoProducts('ebook');
        $this->render('demo_ebooks', ['title' => 'Demo Kitaplar', 'ebooks' => $ebooks], 'main');
    }
}