<?php
declare(strict_types=1);

/**
 * User Modeli
 * 'users' tablosuyla ilgili veritabanı işlemlerini yönetir.
 */
class User {
    
    /** @var \PDO Veritabanı bağlantı nesnesi */
    protected $db;

    /**
     * Modeli veritabanı bağlantısıyla başlatır.
     * @param \PDO $db
     */
    public function __construct(\PDO $db) {
        $this->db = $db;
    }

    /**
     * E-posta adresine göre bir kullanıcıyı bulur.
     * @param string $email
     * @return array|false Kullanıcı bulunduysa dizi, bulunamazsa false
     */
    public function findByEmail(string $email) {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        return $stmt->fetch();
    }

    /**
     * ID'ye göre bir kullanıcıyı bulur (parola hash'i hariç).
     * @param int $id
     * @return array|false Kullanıcı bulunduysa dizi, bulunamazsa false
     */
    public function findById(int $id) {
        $stmt = $this->db->prepare("SELECT user_id, first_name, last_name, email, role, created_at FROM users WHERE user_id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Yeni bir kullanıcı kaydı oluşturur.
     * @param string $firstName
     * @param string $lastName
     * @param string $email
     * @param string $password (hash'lenmemiş)
     * @return string|false Başarılıysa yeni kullanıcının ID'sini, başarısızsa false döndürür.
     */
    public function create(string $firstName, string $lastName, string $email, string $password) {
        // Şifreyi güvenli bir şekilde hash'le
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);

        if (!$passwordHash) {
            return false; // Hash'leme başarısız oldu
        }

        try {
            $stmt = $this->db->prepare(
                "INSERT INTO users (first_name, last_name, email, password_hash) 
                 VALUES (?, ?, ?, ?)"
            );
            $stmt->execute([$firstName, $lastName, $email, $passwordHash]);
            
            return $this->db->lastInsertId();
        } catch (\PDOException $e) {
            // E-posta zaten mevcutsa (UNIQUE kısıtlaması)
            if ($e->getCode() == 23000) {
                return false;
            }
            throw $e; // Diğer hataları fırlat
        }
    }
    
    /**
     * Admin paneli için tüm kullanıcıları listeler.
     * @return array
     */
    public function getAllUsers(): array {
        $stmt = $this->db->query("SELECT user_id, first_name, last_name, email, role, created_at FROM users ORDER BY created_at DESC");
        return $stmt->fetchAll();
    }
    
    /**
     * Kullanıcı profil bilgilerini günceller.
     * @param int $userId
     * @param string $firstName
     * @param string $lastName
     * @param string $email
     * @param string $phone
     * @return bool
     */
    public function updateProfile(int $userId, string $firstName, string $lastName, string $email, string $phone = ''): bool {
        try {
            $stmt = $this->db->prepare(
                "UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE user_id = ?"
            );
            return $stmt->execute([$firstName, $lastName, $email, $phone, $userId]);
        } catch (\PDOException $e) {
            return false;
        }
    }
    
    /**
     * Kullanıcı şifresini değiştirir.
     * @param int $userId
     * @param string $newPassword
     * @return bool
     */
    public function changePassword(int $userId, string $newPassword): bool {
        $passwordHash = password_hash($newPassword, PASSWORD_BCRYPT);
        
        if (!$passwordHash) {
            return false;
        }
        
        try {
            $stmt = $this->db->prepare("UPDATE users SET password_hash = ? WHERE user_id = ?");
            return $stmt->execute([$passwordHash, $userId]);
        } catch (\PDOException $e) {
            return false;
        }
    }
}