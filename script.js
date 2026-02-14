document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const scannerTrigger = document.getElementById('scanner-trigger');
    const uploadBtn = document.getElementById('upload-btn');
    const fileInput = document.getElementById('file-input');
    const scannerPlaceholder = document.getElementById('scanner-placeholder');

    let html5QrcodeScanner = null;
    let isCameraRunning = false;
    let isProcessing = false; // متغير لمنع التكرار المزعج

    // --- 1. Camera Initialization ---
    startCamera();

    scannerTrigger.addEventListener('click', () => {
        if (!isCameraRunning) {
            startCamera();
        }
    });

    function startCamera() {
        if (html5QrcodeScanner === null) {
            html5QrcodeScanner = new Html5Qrcode("reader");
        }

        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        html5QrcodeScanner.start({ facingMode: "environment" }, config, onScanSuccess)
            .then(() => {
                isCameraRunning = true;
                scannerTrigger.classList.add('active');
            })
            .catch(err => {
                console.error("Error starting camera", err);
                Swal.fire({
                    icon: 'error',
                    title: 'خطأ في الكاميرا',
                    text: 'تأكد من السماح بالوصول للكاميرا',
                    confirmButtonText: 'حسناً'
                });
            });
    }

    // --- 2. File Upload Logic ---
    uploadBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', e => {
        if (e.target.files.length == 0) return;

        const imageFile = e.target.files[0];
        const html5QrCode = new Html5Qrcode("reader");
        html5QrCode.scanFile(imageFile, true)
            .then(decodedText => {
                onScanSuccess(decodedText);
            })
            .catch(err => {
                console.error("Error scanning file", err);
                Swal.fire({
                    icon: 'error',
                    title: 'لم يتم العثور على رمز',
                    text: 'تأكد من وضوح الصورة والباركود',
                    confirmButtonText: 'حسناً'
                });
            });
    });

    // --- 3. Scan Processing (Local) ---
    async function onScanSuccess(decodedText) {
        if (isProcessing) return; // إذا كان النظام مشغولاً بمعالجة كود، تجاهل أي مسحة جديدة

        isProcessing = true; // تفعيل القفل
        await processBarcode(decodedText);

        // إعادة السماح بالمسح بعد إغلاق نافذة التنبيه بـ 2 ثانية مثلاً
        setTimeout(() => {
            isProcessing = false;
        }, 2000);
    }

    async function processBarcode(code) {
        if (!code) return;
        const cleanCode = code.trim();

        // جلب البيانات المحلية من localStorage
        let scannedCodes = JSON.parse(localStorage.getItem('scannedCodes') || '[]');

        if (scannedCodes.includes(cleanCode)) {
            // مسح مسبقاً
            showAccessDenied(null, "ممسوح مسبقاً");
        } else {
            // كود جديد - تسجيله
            scannedCodes.push(cleanCode);
            localStorage.setItem('scannedCodes', JSON.stringify(scannedCodes));

            showAccessGranted({ name: 'زائر', type: 'عام' });
        }
    }

    // --- 4. Feedback UI ---
    function showAccessGranted(guest) {
        scannerTrigger.classList.add('valid');
        playSound('success');

        Swal.fire({
            icon: 'success',
            title: 'حياك الله',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true,
            allowOutsideClick: false, // يمنع إغلاق النافذة بالخطأ
            didOpen: () => {
                // يمكنك هنا إيقاف الكاميرا مؤقتاً إذا أردت
                // html5QrcodeScanner.pause();
            },
            willClose: () => {
                // html5QrcodeScanner.resume();
            }
        }).then(() => {
            resetUI();
        });
    }

    function showAccessDenied(guest, message) {
        scannerTrigger.classList.add('invalid');


        Swal.fire({
            icon: 'error',
            title: message,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            allowOutsideClick: false, // يمنع إغلاق النافذة بالخطأ
            didOpen: () => {
                // يمكنك هنا إيقاف الكاميرا مؤقتاً إذا أردت
                // html5QrcodeScanner.pause();
            },
            willClose: () => {
                // html5QrcodeScanner.resume();
            }
        }).then(() => {
            resetUI();
        });
    }

    function resetUI() {
        scannerTrigger.classList.remove('valid', 'invalid');
    }

    // --- 5. Sound ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playSound(type) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        if (type === 'success') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.3);
        }
    }

});