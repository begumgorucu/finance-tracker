# 💰 FinansApp — Kişisel Finans Takip Uygulaması

> React Native ile geliştirilmiş, tek kullanıcılı kişisel finans yönetim uygulaması.  
> Gelir, gider, birikim ve bütçe takibini kolaylaştırır.

---

## 📋 Proje Genel Bakış

**Uygulama Adı:** FinansApp  
**Platform:** iOS & Android (React Native + Expo)  
**Hedef Kullanıcı:** Kişisel gelir/gider takibi yapmak isteyen bireyler  
**Veri Depolama:** AsyncStorage (yerel, sunucusuz)  
**Dil:** Türkçe  
**Tema:** Açık & Koyu mod desteği

---

## 🛠 Teknoloji Yığını

| Teknoloji | Versiyon | Açıklama |
|---|---|---|
| React Native | 0.74+ | Temel framework |
| Expo | SDK 51+ | Geliştirme ortamı |
| React Navigation | v6 | Ekranlar arası geçiş |
| AsyncStorage | ^1.23 | Yerel veri depolama |
| React Native Chart Kit | ^6.12 | Grafik ve görselleştirme |
| date-fns | ^3.6 | Tarih işlemleri |
| Zustand | ^4.5 | Global state yönetimi |
| React Native Vector Icons | ^10 | İkonlar |
| Expo Linear Gradient | ^13 | Renk geçişleri |
| React Native Reanimated | ^3 | Animasyonlar |

---

## 🚀 Kurulum ve Başlangıç

### Ön Gereksinimler
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS için: Xcode veya Expo Go uygulaması
- Android için: Android Studio veya Expo Go uygulaması

### Projeyi Oluştur
```bash
npx create-expo-app FinansApp --template blank
cd FinansApp
```

### Bağımlılıkları Yükle
```bash
npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install @react-native-async-storage/async-storage
npx expo install react-native-chart-kit react-native-svg
npx expo install expo-linear-gradient
npx expo install react-native-reanimated
npm install zustand date-fns
npm install react-native-vector-icons
```

### Uygulamayı Başlat
```bash
npx expo start
```

---

## 📁 Proje Klasör Yapısı

```
FinansApp/
├── assets/
│   ├── icon.png
│   ├── splash.png
│   └── fonts/
├── src/
│   ├── components/          # Yeniden kullanılabilir bileşenler
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── EmptyState.jsx
│   │   ├── transaction/
│   │   │   ├── TransactionItem.jsx
│   │   │   ├── TransactionList.jsx
│   │   │   └── TransactionForm.jsx
│   │   ├── chart/
│   │   │   ├── DonutChart.jsx
│   │   │   ├── BarChart.jsx
│   │   │   └── LineChart.jsx
│   │   └── budget/
│   │       ├── BudgetCard.jsx
│   │       └── BudgetProgress.jsx
│   ├── screens/             # Uygulama ekranları
│   │   ├── HomeScreen.jsx
│   │   ├── TransactionsScreen.jsx
│   │   ├── AddTransactionScreen.jsx
│   │   ├── BudgetScreen.jsx
│   │   ├── SavingsScreen.jsx
│   │   ├── ReportsScreen.jsx
│   │   └── SettingsScreen.jsx
│   ├── store/               # Zustand state yönetimi
│   │   ├── useFinanceStore.js
│   │   ├── useBudgetStore.js
│   │   └── useSavingsStore.js
│   ├── utils/               # Yardımcı fonksiyonlar
│   │   ├── formatCurrency.js
│   │   ├── formatDate.js
│   │   ├── calculations.js
│   │   └── storage.js
│   ├── constants/           # Sabit değerler
│   │   ├── categories.js
│   │   ├── colors.js
│   │   └── theme.js
│   └── navigation/          # Navigasyon yapısı
│       ├── AppNavigator.jsx
│       └── TabNavigator.jsx
├── App.jsx
├── app.json
└── package.json
```

---

## 🗂 Veri Modelleri

### İşlem (Transaction)
```javascript
{
  id: "uuid-v4",                    // Benzersiz kimlik
  type: "income" | "expense",       // Gelir veya gider
  amount: 1500.00,                  // Tutar (₺)
  category: "Maaş",                 // Kategori adı
  categoryIcon: "💼",               // Emoji ikon
  description: "Ocak maaşı",        // Açıklama (opsiyonel)
  date: "2025-01-15T09:00:00.000Z", // ISO tarih
  paymentMethod: "Banka",           // Ödeme yöntemi (opsiyonel)
  createdAt: "2025-01-15T09:01:00Z" // Oluşturma zamanı
}
```

### Bütçe (Budget)
```javascript
{
  id: "uuid-v4",
  category: "Yemek",
  icon: "🍔",
  monthlyLimit: 3000.00,    // Aylık limit
  spent: 1200.00,           // Harcanan
  month: "2025-01",         // Ay (YYYY-MM)
  color: "#FF6B6B"          // Renk kodu
}
```

### Birikim Hedefi (SavingsGoal)
```javascript
{
  id: "uuid-v4",
  name: "Tatil Fonu",
  targetAmount: 15000.00,   // Hedef tutar
  currentAmount: 4500.00,   // Mevcut birikim
  deadline: "2025-12-31",   // Hedef tarih
  icon: "✈️",
  color: "#4ECDC4",
  contributions: [          // Katkılar
    {
      id: "uuid-v4",
      amount: 500.00,
      date: "2025-01-10",
      note: "Aylık katkı"
    }
  ],
  isCompleted: false
}
```

### Kullanıcı Ayarları (UserSettings)
```javascript
{
  currency: "TRY",          // Para birimi
  currencySymbol: "₺",
  theme: "light" | "dark",  // Tema
  language: "tr",
  monthlyIncomeGoal: 20000, // Aylık gelir hedefi
  notifications: {
    budgetAlerts: true,     // Bütçe aşım uyarısı
    savingsReminders: true  // Birikim hatırlatıcısı
  }
}
```

---

## 📱 Ekranlar ve Özellikler

### 1. 🏠 Ana Ekran (`HomeScreen`)

**Amaç:** Finansal durumun genel özetini göstermek.

**Bileşenler:**
- Ay/Yıl seçici başlık
- Bakiye özet kartı (Net Bakiye / Gelir / Gider)
- Harcama dağılımı donut chart
- Son 5 işlem listesi
- Hızlı işlem ekleme butonu (FAB)

**Veri:**
- Seçili aya ait toplam gelir
- Seçili aya ait toplam gider
- Net bakiye = Gelir - Gider
- Kategori bazlı harcama yüzdeleri

**UI Notları:**
- Üstte gradient kart (yeşil→mavi) net bakiyeyi gösterir
- Negatif bakiyede kart kırmızıya döner
- Pull-to-refresh desteği

---

### 2. 💳 İşlemler Ekranı (`TransactionsScreen`)

**Amaç:** Tüm gelir ve giderleri listelemek, filtrelemek.

**Bileşenler:**
- Arama çubuğu
- Filtre bar (Tümü / Gelir / Gider)
- Tarih gruplu işlem listesi
- Her işlemde: ikon, açıklama, kategori, tutar, tarih
- Swipe-to-delete ve düzenleme
- Boş durum görseli

**Filtreler:**
- Tip (gelir/gider/tümü)
- Tarih aralığı
- Kategori
- Tutar aralığı

**Sıralama:**
- Tarihe göre (yeni→eski, varsayılan)
- Tutara göre (büyük→küçük)

---

### 3. ➕ İşlem Ekle/Düzenle Ekranı (`AddTransactionScreen`)

**Amaç:** Yeni işlem eklemek veya mevcut işlemi düzenlemek.

**Form Alanları:**
```
• Tip Seçici: [Gelir] [Gider]   ← Toggle buton
• Tutar: ₺ ___________          ← Sayısal klavye
• Kategori: _________           ← Izgara seçici
• Açıklama: _________           ← Metin girişi (opsiyonel)
• Tarih: ___________            ← Tarih seçici (varsayılan: bugün)
• Ödeme Yöntemi: ____           ← Seçici (opsiyonel)
• [Kaydet] butonu
```

**Gelir Kategorileri:**
| Kategori | Emoji |
|---|---|
| Maaş | 💼 |
| Serbest Çalışma | 💻 |
| Yatırım | 📈 |
| Kira Geliri | 🏠 |
| Hediye | 🎁 |
| Diğer | 💰 |

**Gider Kategorileri:**
| Kategori | Emoji |
|---|---|
| Market | 🛒 |
| Yemek & Restoran | 🍔 |
| Ulaşım | 🚗 |
| Kira | 🏠 |
| Faturalar | 💡 |
| Sağlık | 🏥 |
| Eğlence | 🎬 |
| Giyim | 👕 |
| Eğitim | 📚 |
| Spor | 🏋️ |
| Teknoloji | 📱 |
| Güzellik | 💅 |
| Seyahat | ✈️ |
| Evcil Hayvan | 🐾 |
| Abonelikler | 🔄 |
| Diğer | 💸 |

**Validasyon Kuralları:**
- Tutar 0'dan büyük olmalı
- Tutar zorunlu alan
- Kategori seçimi zorunlu
- Tarih geçerli bir tarih olmalı

---

### 4. 🎯 Bütçe Ekranı (`BudgetScreen`)

**Amaç:** Kategori bazlı aylık harcama limitleri belirlemek ve takip etmek.

**Bileşenler:**
- Ay seçici
- Genel bütçe özeti (toplam limit / harcanan / kalan)
- Kategori bütçe kartları (progress bar ile)
- Yeni bütçe ekleme butonu

**Bütçe Kartı:**
```
[🍔 Yemek]
₺1.200 / ₺3.000 harcandı
[████████░░░░] %40
```

**Renk Kodlaması:**
- 0-60%: Yeşil (güvende)
- 61-85%: Sarı (dikkat)
- 86-100%: Turuncu (uyarı)
- 100%+: Kırmızı (aşıldı)

**Bütçe Aşımında:**
- Kart kırmızıya döner
- "Bütçeyi ₺450 aştınız" uyarısı gösterilir
- İsteğe bağlı bildirim

---

### 5. 💎 Birikim Ekranı (`SavingsScreen`)

**Amaç:** Birikim hedefleri oluşturmak ve para eklemek.

**Bileşenler:**
- Toplam birikim özet kartı
- Birikim hedefi kartları (döngüsel progress)
- Hedef ekle butonu
- Hedefe para ekle modalı

**Birikim Hedef Kartı:**
```
✈️ Tatil Fonu
₺4.500 / ₺15.000
[○○○○○○░░░░] %30
📅 31 Aralık 2025'e 180 gün kaldı
```

**Hedef Durumları:**
- 🟢 Aktif — devam ediyor
- 🏆 Tamamlandı — %100 ulaşıldı
- ⏰ Süre doldu — tarihe ulaşılamadı

**Para Ekle Modalı:**
```
Hedef: Tatil Fonu
Mevcut: ₺4.500
Eklenecek Tutar: ₺ ________
Not: _________ (opsiyonel)
[Kaydet]
```

---

### 6. 📊 Raporlar Ekranı (`ReportsScreen`)

**Amaç:** Detaylı finansal analiz ve görselleştirme.

**Sekmeler:**
1. **Aylık Özet** — Gelir/gider çizgi grafiği (6 ay)
2. **Kategori Analizi** — Kategori bazlı bar chart
3. **Karşılaştırma** — Bu ay vs geçen ay
4. **Harcama Trendi** — Günlük harcama çizgisi

**Metrikler:**
- En çok harcama yapılan kategori
- Ortalama günlük harcama
- Bu ayın en büyük tek harcaması
- Tasarruf oranı (%)

---

### 7. ⚙️ Ayarlar Ekranı (`SettingsScreen`)

**Bölümler:**

**Tercihler:**
- Tema: Açık / Koyu / Sistem
- Para Birimi: ₺ TRY (sabit)
- Aylık Gelir Hedefi ayarı

**Bildirimler:**
- Bütçe aşım uyarısı toggle
- Aylık özet hatırlatıcısı toggle
- Birikim hedef tarihi yaklaşınca uyarı

**Veri Yönetimi:**
- Tüm verileri dışa aktar (JSON)
- Yedek al
- Tüm verileri sil (onaylı)

**Uygulama Hakkında:**
- Versiyon bilgisi
- Gizlilik politikası

---

## 🔄 State Yönetimi (Zustand)

### `useFinanceStore.js`
```javascript
// İşlemler store'u
{
  transactions: [],             // Tüm işlemler
  addTransaction: (tx) => {},
  updateTransaction: (id, tx) => {},
  deleteTransaction: (id) => {},
  getTransactionsByMonth: (year, month) => [],
  getTotalIncome: (year, month) => 0,
  getTotalExpense: (year, month) => 0,
  getNetBalance: (year, month) => 0,
  getCategoryBreakdown: (year, month) => {},
}
```

### `useBudgetStore.js`
```javascript
// Bütçe store'u
{
  budgets: [],
  addBudget: (budget) => {},
  updateBudget: (id, budget) => {},
  deleteBudget: (id) => {},
  getBudgetsByMonth: (month) => [],
  getBudgetProgress: (id) => { limit, spent, percentage },
}
```

### `useSavingsStore.js`
```javascript
// Birikim store'u
{
  goals: [],
  addGoal: (goal) => {},
  updateGoal: (id, goal) => {},
  deleteGoal: (id) => {},
  addContribution: (goalId, amount, note) => {},
  getTotalSavings: () => 0,
}
```

---

## 💾 AsyncStorage Yapısı

```javascript
// Storage anahtarları
const STORAGE_KEYS = {
  TRANSACTIONS: '@finansapp_transactions',
  BUDGETS: '@finansapp_budgets',
  SAVINGS: '@finansapp_savings',
  SETTINGS: '@finansapp_settings',
};

// Yardımcı fonksiyonlar — src/utils/storage.js
async function saveData(key, data) { ... }
async function loadData(key) { ... }
async function deleteData(key) { ... }
```

> **Not:** Tüm veriler cihaz üzerinde saklanır. İnternet bağlantısı gerektirmez.

---

## 🎨 Tasarım Sistemi

### Renk Paleti

```javascript
// src/constants/colors.js
export const colors = {
  // Ana renkler
  primary: '#2C5F8A',       // Koyu mavi — güven, istikrar
  primaryLight: '#4A9ECF',
  accent: '#00C896',        // Yeşil — büyüme, kazanç
  danger: '#E74C3C',        // Kırmızı — gider, uyarı
  warning: '#F39C12',       // Sarı — dikkat

  // Nötr renkler
  background: '#F8FAFB',
  surface: '#FFFFFF',
  border: '#E8EDF2',

  // Metin
  textPrimary: '#1A2332',
  textSecondary: '#6B7A99',
  textMuted: '#9DA8BC',

  // Koyu tema
  dark: {
    background: '#0F1923',
    surface: '#1C2A3A',
    border: '#2A3A4D',
    textPrimary: '#F0F4F8',
    textSecondary: '#8A9BBD',
  }
};
```

### Tipografi

```javascript
export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 32,
    hero: 42,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '800',
  }
};
```

### Spacing & Border Radius

```javascript
export const spacing = {
  xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 24, xxl: 32, xxxl: 48
};

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, full: 9999
};
```

---

## 🧭 Navigasyon Yapısı

```
AppNavigator (Stack)
└── TabNavigator (Bottom Tabs)
    ├── HomeScreen          🏠 Ana Sayfa
    ├── TransactionsScreen  💳 İşlemler
    ├── [FAB → AddTransaction]
    ├── BudgetScreen        🎯 Bütçe
    └── MoreStack
        ├── SavingsScreen   💎 Birikimler
        ├── ReportsScreen   📊 Raporlar
        └── SettingsScreen  ⚙️ Ayarlar
```

**Tab Bar:**
- 5 tab (Ana, İşlemler, [+], Bütçe, Daha Fazla)
- Ortada büyük "+" butonu (FAB tarzı)
- Aktif tab rengi: `primary`
- İkon + etiket kombinasyonu

---

## 🔧 Yardımcı Fonksiyonlar

### `formatCurrency.js`
```javascript
// ₺1.234,56 formatında gösterim
export function formatCurrency(amount, currency = 'TRY') {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

// ₺1,2B kısaltma
export function formatCurrencyShort(amount) { ... }
```

### `formatDate.js`
```javascript
import { format, isToday, isYesterday } from 'date-fns';
import { tr } from 'date-fns/locale';

export function formatDate(date) {
  if (isToday(date)) return 'Bugün';
  if (isYesterday(date)) return 'Dün';
  return format(date, 'd MMMM yyyy', { locale: tr });
}

export function formatMonthYear(date) {
  return format(date, 'MMMM yyyy', { locale: tr });
}
```

### `calculations.js`
```javascript
export function getSavingsRate(income, expense) { ... }
export function getDailyAverage(transactions, month) { ... }
export function getTopCategory(transactions) { ... }
export function getMonthlyTrend(transactions, months) { ... }
```

---

## 📋 Geliştirme Aşamaları

### Aşama 1 — Temel Altyapı
- [ ] Proje kurulumu ve bağımlılıklar
- [ ] Navigasyon yapısı
- [ ] Renk & tema sistemi
- [ ] AsyncStorage yardımcıları
- [ ] Zustand store'ları

### Aşama 2 — İşlem Yönetimi
- [ ] İşlem ekleme/düzenleme/silme
- [ ] İşlem listeleme ve filtreleme
- [ ] Kategori sistemi
- [ ] Veri kalıcılığı (AsyncStorage)

### Aşama 3 — Ana Ekran & Dashboard
- [ ] Bakiye özet kartı
- [ ] Donut chart (kategori dağılımı)
- [ ] Son işlemler listesi
- [ ] Ay seçici

### Aşama 4 — Bütçe Sistemi
- [ ] Bütçe oluşturma/düzenleme/silme
- [ ] Progress bar bileşeni
- [ ] Renk kodlaması
- [ ] Aşım uyarıları

### Aşama 5 — Birikimler
- [ ] Hedef oluşturma
- [ ] Para ekleme modalı
- [ ] İlerleme görselleştirme
- [ ] Tamamlama kutlaması

### Aşama 6 — Raporlar & Grafikler
- [ ] Aylık trend grafiği
- [ ] Kategori bar chart
- [ ] Karşılaştırma analizi
- [ ] Özet metrikler

### Aşama 7 — Ayarlar & Bitirme
- [ ] Tema (açık/koyu)
- [ ] Veri dışa aktarma
- [ ] Bildirim ayarları
- [ ] Genel test & polish

---

## 🚨 Önemli Kurallar

1. **Tüm metinler Türkçe olmalı** — hata mesajları dahil
2. **Para birimi her zaman ₺ (TRY)** — sabit
3. **Silme işlemlerinde her zaman onay modalı** göster
4. **Eksi bakiye kırmızı, artı bakiye yeşil** renk kullan
5. **Boş listeler için EmptyState bileşeni** kullan
6. **Tüm form girişleri için validasyon** ekle
7. **Loading state'leri** göster (veri yüklenirken spinner)
8. **AsyncStorage hataları sessizce yutma** — kullanıcıya bildir

---

## 🧪 Test Verileri

Geliştirme sırasında kullanmak için örnek veri:

```javascript
// src/utils/seedData.js
export const sampleTransactions = [
  { type: 'income', amount: 18500, category: 'Maaş', date: '2025-01-01' },
  { type: 'expense', amount: 3200, category: 'Kira', date: '2025-01-03' },
  { type: 'expense', amount: 450, category: 'Market', date: '2025-01-05' },
  { type: 'expense', amount: 120, category: 'Ulaşım', date: '2025-01-07' },
  { type: 'expense', amount: 280, category: 'Yemek & Restoran', date: '2025-01-10' },
  { type: 'income', amount: 2000, category: 'Serbest Çalışma', date: '2025-01-15' },
  { type: 'expense', amount: 89, category: 'Abonelikler', date: '2025-01-20' },
];
```

---

## 📦 `app.json` Yapılandırması

```json
{
  "expo": {
    "name": "FinansApp",
    "slug": "finansapp",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#2C5F8A"
    },
    "platforms": ["ios", "android"],
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#2C5F8A"
      }
    }
  }
}
```

---

## 💬 Claude Code ile Çalışma İpuçları

Bu projeyi **Claude Code** ile geliştirirken şu şekilde komut verebilirsin:

```
> src/components/transaction/TransactionItem.jsx bileşenini oluştur
> src/screens/HomeScreen.jsx ekranını implement et
> useFinanceStore'a deleteTransaction fonksiyonunu ekle
> Uygulama başlangıcında örnek veri yükle
```

**Önerilen geliştirme sırası:**
1. `App.jsx` → navigasyon kurulumu
2. `src/constants/` → renkler ve temalar
3. `src/utils/storage.js` → veri katmanı
4. `src/store/` → state yönetimi
5. `src/components/common/` → temel bileşenler
6. Ekranlar (yukarıdaki aşama sırasına göre)

---

*FinansApp — Kişisel finans takibini kolaylaştır. 💰*
