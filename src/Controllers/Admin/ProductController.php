<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use Core\Controller;
use Core\Auth;

class ProductController extends Controller {

    private $productModel;

    public function __construct() {
        parent::__construct();
        Auth::protectAdmin('/login');
        $this->productModel = $this->loadModel('Product');
    }

    /**
     * Tüm ürünleri listeler (admin/product_list)
     */
    public function index() {
        $data = [
            'title' => 'Ürün Yönetimi',
            'products' => $this->productModel->getAllProducts()
        ];
        $this->render('admin/product_list', $data, 'admin');
    }

    /**
     * Yeni ürün ekleme formunu gösterir (GET).
     */
    public function create() {
        $data = [
            'title' => 'Yeni Ürün Ekle',
            'product' => null // Formun boş gelmesi için
        ];
        $this->render('admin/product_form', $data, 'admin');
    }

    /**
     * Yeni ürün formundan gelen POST isteğini işler.
     */
    public function store() {
        // Basit POST veri alımı (Daha sonra validasyon eklenebilir)
        $data = [
            'title' => $_POST['title'] ?? '',
            'description' => $_POST['description'] ?? '',
            'type' => $_POST['type'] ?? 'video',
            'price' => (float) ($_POST['price'] ?? 0.00),
            'is_demo' => (int) ($_POST['is_demo'] ?? 0),
            'is_published' => (int) ($_POST['is_published'] ?? 0),
            'cover_image_url' => $this->handleImageUpload($_FILES['cover_image']) // Resim yükleme
        ];

        $newProductId = $this->productModel->create($data);
        
        // Başarılıysa ürün düzenleme sayfasına (dosya eklemek için) yönlendir
        $this->redirect('/admin/products/edit?id=' . $newProductId);
    }

    /**
     * Ürün düzenleme formunu gösterir (GET).
     */
    public function edit() {
        $id = (int) ($_GET['id'] ?? 0);
        if ($id === 0) $this->redirect('/admin/products');

        $product = $this->productModel->findById($id);
        if (!$product) $this->redirect('/admin/products');

        $files = $this->productModel->getFilesByProductId($id);

        $data = [
            'title' => 'Ürünü Düzenle: ' . $product['title'],
            'product' => $product,
            'files' => $files // Ürüne ait dosyaları (bölümleri) da göster
        ];
        $this->render('admin/product_form', $data, 'admin');
    }

    /**
     * Ürün düzenleme formundan gelen POST isteğini işler.
     */
    public function update() {
        $id = (int) ($_POST['product_id'] ?? 0);
        if ($id === 0) $this->redirect('/admin/products');

        $data = [
            'title' => $_POST['title'] ?? '',
            'description' => $_POST['description'] ?? '',
            'type' => $_POST['type'] ?? 'video',
            'price' => (float) ($_POST['price'] ?? 0.00),
            'is_demo' => (int) ($_POST['is_demo'] ?? 0),
            'is_published' => (int) ($_POST['is_published'] ?? 0),
            'cover_image_url' => $_POST['existing_cover_image'] // Mevcut resmi koru
        ];
        
        // Yeni bir resim yüklenmişse
        if (isset($_FILES['cover_image']) && $_FILES['cover_image']['error'] == 0) {
            $data['cover_image_url'] = $this->handleImageUpload($_FILES['cover_image']);
            // Eski resmi silme işlemi de eklenebilir
        }

        $this->productModel->update($id, $data);
        $this->redirect('/admin/products/edit?id=' . $id);
    }

    /**
     * Kapak fotoğrafını /public/uploads/covers/ klasörüne yükler.
     * Güvenlik için bu fonksiyonun iyileştirilmesi gerekir (MIME type, size kontrolü).
     */
    private function handleImageUpload(?array $file): ?string {
        if ($file === null || $file['error'] !== 0) {
            return null;
        }
        
        // config.php'den BASE_PATH'i al
        $uploadDir = BASE_PATH . '/public/uploads/covers/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $filename = uniqid() . '-' . basename($file['name']);
        $targetPath = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            // Sadece URL yolunu döndür
            return '/public/uploads/covers/' . $filename;
        }
        
        return null;
    }
    
    // Not: product_files (video/pdf bölümleri) ekleme/silme için
    // addFile() ve deleteFile() metotları da buraya eklenebilir.
}