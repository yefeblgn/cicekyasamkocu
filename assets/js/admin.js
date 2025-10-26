/*
 * admin.js
 * Açıklama: Admin paneline özel JavaScript dosyası.
 */

document.addEventListener('DOMContentLoaded', function() {

    // --- 1. Admin Sidebar Toggle (Mobil) ---
    const sidebarToggle = document.getElementById('admin-menu-toggle'); // Bu ID'yi admin-header'a eklemelisin
    const adminWrapper = document.querySelector('.admin-wrapper');
    
    if (sidebarToggle && adminWrapper) {
        sidebarToggle.addEventListener('click', function() {
            adminWrapper.classList.toggle('sidebar-open');
        });
    }

    // --- 2. Silme İşlemi Onayı ---
    // 'btn-delete' sınıfına sahip tüm linklere/butonlara tıklandığında
    const deleteButtons = document.querySelectorAll('.btn-delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // JS uyarısını (confirm) göster
            const isConfirmed = confirm('Bu öğeyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.');
            
            if (!isConfirmed) {
                // Teyit edilmezse, linke gitmeyi veya formu göndermeyi engelle
                e.preventDefault();
            }
        });
    });

    // --- 3. Formda Resim Önizleme (product_form.php) ---
    const imageInput = document.getElementById('cover_image_input'); // input[type=file]
    const imagePreview = document.getElementById('cover_image_preview'); // <img> tag
    
    if (imageInput && imagePreview) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // FileReader kullanarak seçilen resmi oku
                const reader = new FileReader();
                reader.onload = function(event) {
                    // Resmin 'src' niteliğini okunan veriyle (data URL) değiştir
                    imagePreview.src = event.target.result;
                    imagePreview.style.display = 'block';
                }
                reader.readAsDataURL(file);
            }
        });
    }
    
    // --- 4. Zengin Metin Editörü (TinyMCE) Başlatma ---
    // 'site_content' tablosundaki 'rich_text' tipi için
    // Bu kodun çalışması için TinyMCE kütüphanesini indirip
    // layouts/admin.php dosyasının <head> bölümüne eklemen gerekir.
    
    if (typeof tinymce !== 'undefined') {
        tinymce.init({
            selector: 'textarea.rich-text-editor',
            plugins: 'advlist autolink lists link image charmap print preview anchor',
            toolbar: 'undo redo | formatselect | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image',
            height: 400,
            language: 'tr_TR' // Türkçe dil paketini de yüklemen gerekir
        });
    } else {
        console.warn('TinyMCE kütüphanesi yüklenemedi. Zengin Metin Editörü (rich_text) çalışmayacak.');
    }

});