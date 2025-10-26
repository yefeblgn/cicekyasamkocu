<?php
declare(strict_types=1);

namespace Core; // (Eğer namespace kullanacaksanız, şimdilik basit tuttum)

use PDO;
use PDOException;

/**
 * Singleton Veritabanı Bağlantı Sınıfı
 * Tüm uygulama boyunca sadece BİR veritabanı bağlantısı olmasını sağlar.
 */
class Database {
    
    private static $instance = null;
    private $pdo;

    /**
     * Constructor private'tır, böylece dışarıdan 'new Database()' ile
     * yeni bir nesne oluşturulamaz.
     */
    private function __construct() {
        // config.php dosyasını bir üst dizinden (src) çağır
        require_once dirname(__DIR__) . '/config.php';

        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
        
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $this->pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            // Geliştirme aşamasında hatayı göster
            throw new PDOException("Veritabanı bağlantı hatası: " . $e->getMessage(), (int)$e->getCode());
            // Canlı ortamda:
            // die('Veritabanına bağlanılamıyor. Lütfen daha sonra tekrar deneyin.');
        }
    }

    /**
     * Bağlantı nesnesini almak için kullanılan ana metod.
     * @return Database
     */
    public static function getInstance(): Database {
        if (self::$instance === null) {
            self::$instance = new self(); // Kendi nesnesini oluşturur
        }
        return self::$instance;
    }

    /**
     * PDO bağlantı nesnesini döndürür.
     * @return PDO
     */
    public function getConnection(): PDO {
        return $this->pdo;
    }

    /**
     * Sorguları çalıştırmak için bir yardımcı metod (İsteğe bağlı ama çok kullanışlı)
     * * @param string $sql SQL sorgusu (placeholder'lar ile, örn: "SELECT * FROM users WHERE id = ?")
     * @param array $params Parametre dizisi (örn: [1])
     * @return \PDOStatement
     */
    public function query(string $sql, array $params = []): \PDOStatement {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }
}