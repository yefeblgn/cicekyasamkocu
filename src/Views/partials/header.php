<?php
// Bu dosya layouts/main.php tarafından çağırılır.
// SITE_URL ve helpers.php (get_content) yüklendiği varsayılır.
?>
<header class="site-header">
    <div class="header-container">
    
        <div class="logo">
            <a href="<?php echo SITE_URL; ?>/">
                <img src="<?php echo get_content('site_logo_url', SITE_URL . '/public/assets/images/logo.svg'); ?>" 
                     alt="<?php echo get_content('site_title', 'Çiçek Yaşam Koçu'); ?> Logo">
            </a>
        </div>
        
        <nav class="main-nav">
            <ul>
                <li><a href="<?php echo SITE_URL; ?>/" class="<?php echo set_active_link('/'); ?>">Anasayfa</a></li>
                <li><a href="<?php echo SITE_URL; ?>/store" class="<?php echo set_active_link('/store'); ?>">Mağaza</a></li>
                <li class="dropdown">
                    <a href="#">Demolar</a>
                    <ul class="dropdown-menu">
                        <li><a href="<?php echo SITE_URL; ?>/demo/videos">Demo Videolar</a></li>
                        <li><a href="<?php echo SITE_URL; ?>/demo/ebooks">Demo Kitaplar</a></li>
                    </ul>
                </li>
                <li><a href="<?php echo SITE_URL; ?>/about" class="<?php echo set_active_link('/about'); ?>">Hakkında</a></li>
            </ul>
        </nav>
        
        <!-- Search Bar -->
        <div class="search-container">
            <div class="search-input-wrapper">
                <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                </svg>
                <input 
                    type="text" 
                    id="search-input" 
                    placeholder="Ürün ara..." 
                    autocomplete="off"
                    aria-label="Ürün arama"
                >
                <button class="search-clear-btn" title="Temizle" aria-label="Aramayı temizle">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            
            <!-- Suggestions Dropdown -->
            <div id="search-suggestions"></div>
        </div>
        
        <div class="header-auth">
            <?php if (Core\Auth::check()): ?>
            <!-- Notifications (Only for logged-in users) -->
            <div class="notification-wrapper">
                <button id="notification-bell" class="btn-icon" title="Bildirimler" aria-label="Bildirimler">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    </svg>
                    <span id="notification-badge">0</span>
                </button>
                
                <!-- Notification Dropdown -->
                <div id="notification-dropdown"></div>
            </div>
            <?php endif; ?>
            
            <!-- Wishlist -->
            <div class="wishlist-icon-wrapper">
                <a href="<?php echo SITE_URL; ?>/account/wishlist" class="btn-icon" title="Favorilerim">
                    <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </a>
                <span id="wishlist-badge">0</span>
            </div>
            
            <!-- Shopping Cart -->
            <div class="cart-icon-wrapper">
                <a href="<?php echo SITE_URL; ?>/cart" id="cart-icon" class="btn-icon" title="Sepetim">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                    </svg>
                </a>
                <span id="cart-badge">0</span>
                
                <!-- Mini Cart Dropdown -->
                <div id="mini-cart-dropdown">
                    <div id="mini-cart-items">
                        <div class="empty-cart">
                            <p>🛒 Sepetiniz boş</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Theme Toggle Button -->
            <button id="theme-toggle" class="btn-icon" title="Tema Değiştir" aria-label="Koyu/Açık tema değiştir">
                <svg class="theme-icon sun" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/>
                </svg>
                <svg class="theme-icon moon" width="20" height="20" fill="currentColor" viewBox="0 0 16 16" style="display:none;">
                    <path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278z"/>
                </svg>
            </button>
            
            <?php if (Core\Auth::check()): ?>
                
                <!-- Kullanıcı Dropdown Menüsü -->
                <div class="user-menu-dropdown">
                    <button class="user-menu-trigger" aria-label="Kullanıcı Menüsü">
                        <div class="user-avatar">
                            <?php 
                            $user = Core\Auth::user();
                            $initials = strtoupper(substr($user['first_name'], 0, 1) . substr($user['last_name'], 0, 1));
                            echo htmlspecialchars($initials);
                            ?>
                        </div>
                        <span class="user-name"><?php echo htmlspecialchars($user['first_name']); ?></span>
                        <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/>
                        </svg>
                    </button>
                    
                    <div class="user-menu-content">
                        <?php if (Core\Auth::isAdmin()): ?>
                            <a href="<?php echo SITE_URL; ?>/admin" class="user-menu-item">
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
                                    <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319z"/>
                                </svg>
                                Admin Paneli
                            </a>
                            <div class="user-menu-divider"></div>
                        <?php endif; ?>
                        
                        <a href="<?php echo SITE_URL; ?>/account" class="user-menu-item">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                            </svg>
                            Profilim
                        </a>
                        <a href="<?php echo SITE_URL; ?>/account/library" class="user-menu-item">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z"/>
                            </svg>
                            Kitaplığım
                        </a>
                        <a href="<?php echo SITE_URL; ?>/account/orders" class="user-menu-item">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                            </svg>
                            Siparişlerim
                        </a>
                        <div class="user-menu-divider"></div>
                        <a href="<?php echo SITE_URL; ?>/logout" class="user-menu-item user-menu-logout">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path fill-rule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/>
                                <path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/>
                            </svg>
                            Çıkış Yap
                        </a>
                    </div>
                </div>
                
            <?php else: ?>
                
                <a href="<?php echo SITE_URL; ?>/login" class="btn-header-auth btn-outline">Giriş Yap</a>
                <a href="<?php echo SITE_URL; ?>/register" class="btn-header-auth btn-solid">Kayıt Ol</a>
                
            <?php endif; ?>
        </div>
        
        <button id="mobile-menu-toggle" aria-label="Menüyü aç">
            <span></span>
            <span></span>
            <span></span>
        </button>
        
    </div>
</header>