<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use PDO;

class HomeController extends Controller {

    /**
     * Anasayfayı gösterir.
     */
    public function index() {
        // 'site_content' tablosundaki tüm verileri çekip 'content' dizisine atar.
        // (content_key => content_value) şeklinde
        $stmt = $this->db->query("SELECT content_key, content_value FROM site_content");
        $content = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        
        $data = [
            'title' => $content['site_title'] ?? APP_NAME,
            'content' => $content
        ];

        $this->render('home', $data, 'main'); // layouts/main.php şablonuyla src/Views/home.php'yi bas
    }

    /**
     * Hakkında sayfasını gösterir.
     */
    public function about() {
        $stmt = $this->db->query("SELECT content_key, content_value FROM site_content");
        $content = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        
        $data = [
            'title' => ($content['about_page_title'] ?? 'Hakkımızda') . ' - ' . $content['site_title'],
            'content' => $content
        ];

        $this->render('about', $data, 'main');
    }
}