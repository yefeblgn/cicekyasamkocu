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
     * Plesk Windows IIS için REQUEST_URI kullanır.
     */
    public function resolve() {
        
        // REQUEST_URI'yi al (Plesk Windows IIS için)
        $requestUri = $_SERVER['REQUEST_URI'] ?? '/';
        
        // Query string varsa ayır (örn: /store?type=video -> /store)
        $uri = parse_url($requestUri, PHP_URL_PATH);
        
        // Null kontrolü
        if ($uri === null) {
            $uri = '/';
        }
        
        // index.php'yi temizle (eğer URL'de varsa)
        $uri = str_replace('/index.php', '', $uri);
        
        // Boş ise ana sayfa
        if (empty($uri) || $uri === '') {
            $uri = '/';
        }
        
        // Başındaki ve sonundaki / işaretlerini temizle
        $uri = '/' . trim($uri, '/');
        
        // Eğer sadece / ise olduğu gibi bırak
        if ($uri === '//') {
            $uri = '/';
        }
        
        // DEBUG MODU: Router bilgisi göster
        if (defined('DEBUG_MODE') && DEBUG_MODE && isset($_GET['debug'])) {
            echo "<pre style='background:#f0f0f0;padding:15px;border:2px solid #333;'>";
            echo "<b>🔍 ROUTER DEBUG (Plesk Windows IIS):</b>\n";
            echo "REQUEST_URI: {$requestUri}\n";
            echo "Parsed URI: {$uri}\n";
            echo "Request Method: " . $_SERVER['REQUEST_METHOD'] . "\n";
            echo "\n<b>GET Parameters:</b>\n";
            print_r($_GET);
            echo "\n<b>POST Parameters:</b>\n";
            print_r($_POST);
            echo "\n<b>Available GET Routes:</b>\n";
            print_r(array_keys($this->routes['GET']));
            echo "\n<b>Available POST Routes:</b>\n";
            print_r(array_keys($this->routes['POST']));
            echo "</pre>";
        }

        // Statik dosyalara (CSS, JS, resimler) doğrudan erişim varsa Router'ı atla
        // Bu sayede /assets/css/style.css gibi dosyalar normal şekilde yüklenebilir
        $staticExtensions = ['css', 'js', 'jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'woff', 'woff2', 'ttf', 'eot', 'ico'];
        $extension = pathinfo($uri, PATHINFO_EXTENSION);
        if (in_array(strtolower($extension), $staticExtensions)) {
            // Statik dosya ise Router'ı atla, 404 ver
            return;
        }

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