<?php
declare(strict_types=1);

namespace Core;

use PDO;

/**
 * Ana Controller Sınıfı
 * Tüm controller'lar bu sınıfı 'extends' (genişletir) edecek.
 */
abstract class Controller {

    protected $db;

    public function __construct() {
        // Her controller oluşturulduğunda veritabanı bağlantısını hazır et
        $this->db = Database::getInstance()->getConnection();
    }

    /**
     * Bir Model dosyasını yükler ve veritabanı bağlantısını enjekte eder.
     *
     * @param string $modelName Yüklenecek modelin adı (örn: 'User')
     * @return object Model nesnesi
     */
    protected function loadModel(string $modelName) {
        $modelFile = BASE_PATH . "/src/Models/{$modelName}.php";
        
        if (file_exists($modelFile)) {
            require_once $modelFile;
            // Modeli 'new User($this->db)' şeklinde başlat
            return new $modelName($this->db);
        } else {
            throw new \Exception("Model dosyası bulunamadı: {$modelFile}");
        }
    }

    /**
     * View::render() için bir kısayol metodu.
     *
     * @param string $viewName Render edilecek view dosyasının adı
     * @param array $data View'e gönderilecek veriler
     * @param string $layout Kullanılacak şablon
     */
    protected function render(string $viewName, array $data = [], string $layout = 'main') {
        View::render($viewName, $data, $layout);
    }

    /**
     * Kullanıcıyı başka bir sayfaya yönlendiren yardımcı metod.
     *
     * @param string $url Yönlendirilecek URL (örn: '/login')
     */
    protected function redirect(string $url) {
        // config.php'deki SITE_URL'yi kullanarak tam URL oluştur
        if (!defined('SITE_URL')) {
            require_once dirname(__DIR__) . '/config.php';
        }
        
        header('Location: ' . SITE_URL . $url);
        exit;
    }
}