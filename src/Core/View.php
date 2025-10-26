<?php
declare(strict_types=1);

namespace Core;

class View {

    /**
     * Bir view dosyasını (HTML) render eder ve verileri içine enjekte eder.
     *
     * @param string $viewName Render edilecek view dosyasının adı (örn: 'home', 'admin/dashboard')
     * @param array $data View içinde kullanılacak değişkenler (örn: ['title' => 'Anasayfa'])
     * @param string|null $layout Kullanılacak ana şablon (örn: 'main', 'admin'). 'null' ise şablon kullanılmaz.
     */
    public static function render(string $viewName, array $data = [], ?string $layout = 'main') {
        
        // $data dizisindeki anahtarları değişkenlere dönüştürür.
        // ['title' => 'Anasayfa'] -> $title = 'Anasayfa'
        extract($data, EXTR_SKIP);

        // View dosyasının tam yolunu bul
        $viewPath = BASE_PATH . "/src/Views/" . str_replace('.', '/', $viewName) . ".php";

        if (!file_exists($viewPath)) {
            throw new \Exception("View dosyası bulunamadı: {$viewPath}");
        }

        // Çıktı tamponlamayı başlat.
        // Bu, view dosyasının içeriğini bir değişkene almamızı sağlar.
        ob_start();
        
        try {
            require $viewPath;
        } catch (\Exception $e) {
            ob_end_clean(); // Hata olursa tamponu temizle
            throw $e; // Hatayı fırlat
        }

        // View dosyasının render edilmiş içeriğini al
        $content = ob_get_clean();

        // Eğer layout 'null' ise, sadece içeriği bas ve bitir
        if ($layout === null) {
            echo $content;
            return;
        }

        // Layout (şablon) dosyasının yolunu bul
        $layoutPath = BASE_PATH . "/src/Views/layouts/{$layout}.php";

        if (!file_exists($layoutPath)) {
            throw new \Exception("Layout dosyası bulunamadı: {$layoutPath}");
        }

        // Layout dosyasını yükle. Layout dosyası içinde '$content' değişkeni kullanılabilir olmalı.
        require $layoutPath;
    }
}