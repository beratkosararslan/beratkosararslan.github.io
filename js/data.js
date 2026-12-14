/* ==========================================================================
   PROJE VERİLERİ (DATA.JS)
   Yeni proje eklemek için dizinin içine aynı yapıda yeni bir nesne ekle.
   isActive: true  -> Turkuaz vurgulu rozet ("Çalışır Durumda" gibi)
   isActive: false -> Buz grisi rozet ("Geliştirme Aşamasında" gibi)
   ========================================================================== */

const PROJECTS = [
  {
    title: "Samantha",
    status: "Çalışır Durumda",
    isActive: true,
    description:
      "Yerel dil modelleri kullanarak çalışan, buluta bağımlı olmayan kişisel haber ve günlük brifing arayüzü.",
    tech: ["Python", "Ollama", "HTML", "CSS"],
    links: [
      // Repo adı farklıysa sonundaki "Samantha" kısmını doğrula/güncelle
      { label: "GitHub", url: "https://github.com/Berat740/Samantha" }
    ]
  },
  {
    title: "HabitsCalender",
    status: "Çalışır Durumda",
    isActive: true,
    description:
      "Günlük alışkanlık takibi ve etkileşimli ana ekran widget'ları sunan yerel veritabanlı Android mobil uygulaması.",
    tech: [".NET MAUI", "C#", "SQLite", "Android"],
    links: [
      { label: "GitHub", url: "https://github.com/Berat740/HabitsCalender" }
    ]
  },
  {
    title: "TARS",
    status: "Geliştirme Aşamasında",
    isActive: false,
    description:
      "Gizlilik odaklı, yerel SQL Server veritabanı ve masaüstü arayüzüyle kurgulanan kişisel AI asistan projesi.",
    tech: ["C# WinForms", "MS SQL", "Python", "Ollama"],
    links: [
      // Repo adı farklıysa veya henüz yayında değilse burayı güncelle
      { label: "GitHub", url: "https://github.com/Berat740/TARS-AI-Assistant" }
    ]
  },
  {
    title: "GökArslan",
    status: "Geliştirme Aşamasında",
    isActive: false,
    description:
      "Staj sürecinde temelleri atılan, ilişkisel veritabanı mimarisi üzerine kurulu havacılık yönetim masaüstü uygulaması.",
    tech: ["C#", "T-SQL", "SQL Server"],
    links: [
      // Repo adı farklıysa sonundaki "GokArslan" kısmını doğrula/güncelle
      { label: "GitHub", url: "https://github.com/Berat740/Gokarslan_Aviation_System" }
    ]
  }
];