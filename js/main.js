/* ==========================================================================
   ANA ETKİLEŞİMLER (MAIN.JS)
   ========================================================================== */

// İleride Formspree veya Web3Forms bağladığında API adresini buraya yazacaksın.
// Boş bırakıldığı sürece form yerel test modunda çalışır.
const FORM_ENDPOINT = "";

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  initCopyEmail();
  initContactForm();
});

/* --------------------------------------------------------------------------
   1. PROJE KARTLARINI DİNAMİK OLUŞTURMA (projeler.html)
   -------------------------------------------------------------------------- */
function renderProjects() {
  const grid = document.getElementById("projects-grid");

  // Başka bir sayfadaysak (grid yoksa) veya veri yüklenmediyse fonksiyondan çık
  if (!grid || typeof PROJECTS === "undefined") return;

  // HTML'deki geçici placeholder yazısını temizle
  grid.innerHTML = "";

  PROJECTS.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    // Üst kısım: Başlık, durum rozeti, açıklama ve teknoloji etiketleri
    const body = document.createElement("div");

    const topRow = document.createElement("div");
    topRow.className = "project-card-top";

    const title = document.createElement("h2");
    title.className = "project-title";
    title.textContent = project.title;

    const badge = document.createElement("span");
    badge.className = project.isActive
      ? "status-badge status-active"
      : "status-badge";
    badge.textContent = project.status;

    topRow.append(title, badge);

    const desc = document.createElement("p");
    desc.className = "project-description";
    desc.textContent = project.description;

    const techList = document.createElement("ul");
    techList.className = "project-tech";

    project.tech.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      techList.appendChild(li);
    });

    body.append(topRow, desc, techList);

    // Alt kısım: Proje bağlantıları
    const footer = document.createElement("div");
    footer.className = "project-footer";

    project.links.forEach((linkItem) => {
      if (linkItem.url && linkItem.url !== "#") {
        const anchor = document.createElement("a");
        anchor.className = "project-link";
        anchor.href = linkItem.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = `${linkItem.label} ↗`;
        footer.appendChild(anchor);
      } else {
        const span = document.createElement("span");
        span.className = "footer-link";
        span.style.fontSize = "var(--text-xs)";
        span.textContent =
          linkItem.url === "#" ? `${linkItem.label} (Bağlantı eklenecek)` : linkItem.label;
        footer.appendChild(span);
      }
    });

    card.append(body, footer);
    grid.appendChild(card);
  });
}

/* --------------------------------------------------------------------------
   2. E-POSTA KOPYALAMA BUTONU (iletisim.html)
   -------------------------------------------------------------------------- */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const emailText = document.getElementById("email-text");

  if (!copyBtn || !emailText) return;

  copyBtn.addEventListener("click", async () => {
    const email = emailText.textContent.trim();

    try {
      await navigator.clipboard.writeText(email);
      showCopiedState(copyBtn);
    } catch {
      // Tarayıcı pano API'sine izin vermezse yedek yöntem
      const tempInput = document.createElement("textarea");
      tempInput.value = email;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      showCopiedState(copyBtn);
    }
  });
}

function showCopiedState(button) {
  const originalText = button.textContent;
  button.textContent = "Kopyalandı!";
  button.disabled = true;

  setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
  }, 2000);
}

/* --------------------------------------------------------------------------
   3. İLETİŞİM FORMU DOĞRULAMA VE GÖNDERİM (iletisim.html)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");

  if (!form || !statusEl) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const name = formData.get("name").toString().trim();
    const email = formData.get("email").toString().trim();
    const message = formData.get("message").toString().trim();

    if (!name || !email || !message) {
      setFormStatus(statusEl, "Lütfen tüm alanları doldurun.", "error");
      return;
    }

    // Endpoint henüz tanımlanmadıysa yerel test modunda çalıştır
    if (!FORM_ENDPOINT) {
      console.log("Form Test Verisi:", { name, email, message });
      setFormStatus(
        statusEl,
        "Test modu: Mesaj doğrulandı. Yayınlama aşamasında mail servisi bağlandığında gerçek gönderim aktif olacak.",
        "success"
      );
      form.reset();
      return;
    }

    // Gerçek form servisi bağlıysa POST isteği gönder
    submitBtn.disabled = true;
    submitBtn.textContent = "Gönderiliyor...";
    setFormStatus(statusEl, "", "");

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        setFormStatus(statusEl, "Mesajınız başarıyla gönderildi. Teşekkürler!", "success");
        form.reset();
      } else {
        setFormStatus(statusEl, "Gönderim sırasında bir hata oluştu. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      setFormStatus(statusEl, "Bağlantı hatası oluştu. İnternet bağlantınızı kontrol edin.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Mesaj Gönder";
    }
  });
}

function setFormStatus(element, text, type) {
  element.textContent = text;
  element.className = "form-status";
  if (type) {
    element.classList.add(type);
  }
}