<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Güvenli Ödeme - Çiçek Yaşam Koçu</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .payment-container {
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 900px;
            width: 100%;
            overflow: hidden;
        }
        
        .payment-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 30px;
            text-align: center;
            color: white;
        }
        
        .payment-header h1 {
            font-size: 28px;
            font-weight: 600;
            margin-bottom: 8px;
        }
        
        .payment-header p {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .payment-body {
            padding: 40px;
            min-height: 500px;
            position: relative;
        }
        
        .loading-spinner {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
        }
        
        .spinner {
            border: 4px solid rgba(0, 0, 0, 0.1);
            border-left-color: #667eea;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .loading-text {
            color: #666;
            font-size: 16px;
            margin-top: 15px;
        }
        
        .iyzico-content {
            width: 100%;
        }
        
        .security-badges {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            margin-top: 30px;
        }
        
        .security-badge {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: #666;
        }
        
        .security-icon {
            width: 20px;
            height: 20px;
            color: #28a745;
        }
        
        @media (max-width: 768px) {
            .payment-container {
                border-radius: 0;
            }
            
            .payment-header h1 {
                font-size: 22px;
            }
            
            .payment-body {
                padding: 20px;
            }
            
            .security-badges {
                flex-direction: column;
                gap: 10px;
            }
        }
    </style>
</head>
<body>
    <div class="payment-container">
        <div class="payment-header">
            <h1>🔒 Güvenli Ödeme</h1>
            <p>Ödemeniz Iyzico güvencesiyle işlenmektedir</p>
        </div>
        
        <div class="payment-body">
            <div class="loading-spinner" id="loadingSpinner">
                <div class="spinner"></div>
                <div class="loading-text">Ödeme formu yükleniyor...</div>
            </div>
            
            <div class="iyzico-content" id="iyzicoContent">
                <?php 
                // Iyzico'dan gelen HTML içeriği
                echo $iyzicoContent ?? ''; 
                ?>
            </div>
            
            <div class="security-badges">
                <div class="security-badge">
                    <svg class="security-icon" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
                    </svg>
                    256-bit SSL Şifreleme
                </div>
                <div class="security-badge">
                    <svg class="security-icon" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    PCI DSS Sertifikalı
                </div>
                <div class="security-badge">
                    <svg class="security-icon" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 015.905-.75 1 1 0 001.937-.5A5.002 5.002 0 0010 2z"/>
                    </svg>
                    3D Secure Destekli
                </div>
            </div>
        </div>
    </div>
    
    <script>
        // Iyzico formu yüklendiğinde loading spinner'ı gizle
        window.addEventListener('load', function() {
            setTimeout(function() {
                const spinner = document.getElementById('loadingSpinner');
                if (spinner) {
                    spinner.style.display = 'none';
                }
            }, 1000);
        });
        
        // Sayfa yüklenirken bile formu göster
        document.addEventListener('DOMContentLoaded', function() {
            const content = document.getElementById('iyzicoContent');
            if (content && content.innerHTML.trim() !== '') {
                setTimeout(function() {
                    document.getElementById('loadingSpinner').style.display = 'none';
                }, 500);
            }
        });
    </script>
</body>
</html>
