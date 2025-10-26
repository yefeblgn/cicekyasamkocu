<?php
declare(strict_types=1);

namespace Core;

/**
 * Basit bir URL Yönlendirici (Router) Sınıfı
 */
class Router {
    
    // GET ve POST istekleri için rotaları tutan dizi
    private $routes = [
        'GET'  => [],
        'POST' => []
    ];

    /**
     * Bir GET rotası tanımlar.
     * @param string $uri URL (örn: '/hakkimizda')
     * @param array $callback [ControllerAdı::class, 'metodAdı'] (örn: [HomeController::class, 'about'])
     */
    public function get(string $uri, array $callback) {
        $this->routes['GET'][$uri] = $callback;
    }

    /**
     * Bir POST rotası tanımlar.
     * @param string $uri URL (örn: '/login-post')
     * @param array $callback [ControllerAdı::class, 'metodAdı']
     */
    public function post(string $uri, array $callback) {
        $this->routes['POST'][$uri] = $callback;
    }

    /**
     * Gelen isteği analiz eder ve ilgili rotayı çalıştırır.
     */

/**
     * Gelen isteği analiz eder ve ilgili rotayı çalıştırır.
     * .htaccess'ten gelen ?url= parametresini okur.
     */
    public function resolve() {
        
        // Yolu, .htaccess'ten gelen 'url' parametresinden al
        $uri = $_GET['url'] ?? '/';
        
        // Başındaki ve sonundaki / işaretlerini temizle
        $uri = trim($uri, '/');
        
        // Başına tekrar / ekle (anasayfa '' ise '/' olur, /login ise /login olur)
        $uri = '/' . $uri;

        $method = $_SERVER['REQUEST_METHOD'];

        // Rota var mı diye kontrol et
        $callback = $this->routes[$method][$uri] ?? null;

        // Rota bulunamazsa
        if ($callback === null) {
            $this->notFound();
            return;
        }

        // Rota bir Controller dizisi ise [Controller::class, 'method']
        if (is_array($callback)) {
            $controllerName = $callback[0]; // örn: 'App\Controllers\HomeController'
            $methodName = $callback[1];     // örn: 'index'

            // Controller dosyasını yükle (Namespace'e göre yolu düzenle)
            // 'App\Controllers\HomeController' -> 'src/Controllers/HomeController.php'
            $controllerFile = BASE_PATH . '/' . str_replace(['App\\', '\\'], ['src/', '/'], $controllerName) . '.php';

            if (!file_exists($controllerFile)) {
                 throw new \Exception("Controller dosyası bulunamadı: {$controllerFile}");
            }
            require_once $controllerFile;

            // Controller'ı başlat
            $controller = new $controllerName();

            // Metod var mı kontrol et
            if (!method_exists($controller, $methodName)) {
                throw new \Exception("Metod bulunamadı: {$controllerName}::{$methodName}");
            }

            // Controller metodunu çalıştır
            $controller->$methodName();
        }
    
    }

    /**
     * Rota bulunamadığında 404 sayfası gösterir.
     */
    private function notFound() {
        http_response_code(404);
        // 'errors/404' adında bir view dosyanızın olduğunu varsayar
        // 'null' layout, header/footer olmadan sadece 404 içeriğini basar
        try {
            View::render('errors/404', ['title' => 'Sayfa Bulunamadı'], 'main');
        } catch (\Exception $e) {
            // Eğer 404 view'i de yoksa basit bir mesaj bas
            echo "<h1>404 - Sayfa Bulunamadı</h1>";
            echo "<p>Aradığınız sayfa mevcut değil.</p>";
        }
        exit;
    }
}