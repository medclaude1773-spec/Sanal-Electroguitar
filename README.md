# Sanal Gitar
Windows 11 x64 için kamera destekli gitar alıştırmaları. Parmak konumu, sanal teller, çok sesli nota ve akor tahmini ve Türkçe ders anlatımı. Kamera görüntüsü cihazda işlenir.

## Kullanım
Sanal-Gitar.exe dosyasını açın. Konsol penceresini açık bırakın. Kamerayı açın. Elime hizala ile hedef telin yüksekliğini ayarlayın. İşaret parmağınızı hedefe getirip başparmağınızla birleştirin, ardından açın. Alternatif olarak fareyle tıklayın. Sesli anlat düğmesi sistemdeki Türkçe konuşma desteğini kullanır. Sesler sentezlenir. Kamera ve mikrofon verileri cihazda işlenir.

> **Go kurulu değilse veya Windows Uygulama Denetimi (Smart App Control) imzasız `.exe` dosyasını engelliyorsa:** MediaPipe dosyalarını `www/mp` altına açtıktan sonra proje dizininde `node serve.cjs` çalıştırarak uygulamayı doğrudan Edge ile açabilirsiniz.

## Kaynaktan derleme
Go 1.23 x64 ve Node.js 20+ ile Windows PowerShell üzerinde proje dizininde çalıştırın.

```powershell
npm pack @mediapipe/hands@0.4.1675469240
mkdir -Force www/mp
tar -xzf mediapipe-hands-0.4.1675469240.tgz -C www/mp --strip-components=1
go build -trimpath -o Sanal-Gitar.exe main.go
```

MediaPipe Hands (Google, Apache 2.0) ve Go lisansları ektedir.

## Tekrarlanabilir denemeler

Proje dizininde `node --test` çalıştırın. Testler sentetik sesler ve el koordinatları kullanır. Linux üzerinden Windows derlemesi için MediaPipe dosyalarını yukarıdaki gibi açtıktan sonra `GOOS=windows GOARCH=amd64 go build -trimpath -o Sanal-Gitar.exe main.go` çalıştırın.

**04 · Akorlar** dersini seçin. Otomatik ilerleme açıkken sırayla A, S ve D tuşlarına basıp bırakın. Tur tamamlanmalıdır. Ayrıntıları incelemek için otomatik ilerlemeyi kapatıp tuşu basılı tutun.

| Tuş | Akor | 6. telden 1. tele perdeler | Beklenen sesler |
| --- | --- | --- | --- |
| A | Mi minör | 022000 | Mi2 Si2 Mi3 Sol3 Si3 Mi4 |
| S | La minör | x02210 | La2 Mi3 La3 Do4 Mi4 |
| D | Re majör | xx0232 | Re3 La3 Re4 Fa♯4 |

- **Fare** ile telleri tut seçeneğini açıp tabloda gösterilen noktalara tıklayın. x olan telleri atlayın. Aynı noktaya tekrar tıklayınca yalnız o nota eksik görünmelidir. Denemeler arasında Telleri bırak düğmesini kullanın.
- **Klavye** ile perde seçin ve 1–6 tuşlarını birlikte tutun. Bir tuşu bırakınca diğer teller sürmelidir.
- **Kamera** önünde iki elinizi açın. Farklı telleri hedefleyip işaret, orta, yüzük veya serçe parmaklarınızı kendi başparmağınıza yaklaştırın. Kapanmadan önceki son açık konum kullanılır. Kapalı tutunca ses tekrar başlamamalıdır. Bir parmağı açınca diğer teller sürmelidir. Ellerin örtüşmesi takibi bozabilir.
- **Mikrofon** için kulaklık kullanın. Gerçek gitarda tabloyu deneyin. Panel Mi2–Si4 aralığında en fazla altı ses tahmin eder. Akor adı nota sınıflarına, eksik ve fazla listeleri oktavlara da bakar. Aynı ses farklı tellerde üretilebildiğinden mikrofon tel ve perdeyi kesin belirleyemez. Tel ve perde hedefte ve sanal girişte gösterilir. Güçlü harmonikler fazladan nota gibi duyulabilir, zayıf oktavlar harmonik sanılabilir. Mikrofon ders adımını değiştirmez.

## Dört çalgıyla çalışma

Üstteki Çalgı menüsünden seçim yapın. Çalgı değiştirmek devam eden dersi ve sesleri durdurur. Kamera ve mikrofon açıksa çalışmayı sürdürür. Her çalgıda yeşil hedefi fare, tuşlar veya kamerada başparmakla birleştirme hareketiyle çalabilirsiniz. Sesli anlat için sistemde Türkçe konuşma desteği gerekir.

| Çalgı | Düzen | İlk ders | Son ders |
| --- | --- | --- | --- |
| Elektro gitar | 6 tel, 0–7. perdeler | 1. telde 1–4. perdeler | A S D |
| Bağlama | Kara düzen, alt La3, orta Re3, üst Sol3 | 1 2 3 2 1 | A S D |
| Arp | Soldan sağa Do4–Do5, 8 tel | 1 2 3 4 5 6 7 8 | A S D |
| Bateri | Bas davul, trampet, hi-hat, tom, pes tom, zil | 1 2 1 2 | A S A S |

Her ders için otomatik ilerlemeyi açın. Tablodaki tuşları sırayla basıp bırakın. Son adımda tur tamamlandı mesajını kontrol edin. Bateride birlikte vuruşlar 120 ms içinde algılanır. Fareyle birleşik vuruş için pedlerin altındaki iki düğmeyi kullanabilirsiniz.

Bağlama her tel grubunu tek ses ve eşit aralıklı yarım seslerle temsil eder. Koma perdeleri yoktur. Arp tek oktavlıdır. Bateride mikrofonun üç frekans bandına göre yaptığı bas davul, trampet ve hi-hat tahmini deneyseldir. Tom ve zili ayrı tanımaz. Tüm sesler sentezlenir.

## Windows testi

GitHub Actions, Windows Server 2025 x64 üzerinde birim testlerini, MediaPipe paketini, EXE derlemesini ve Edge ile ders akışını dener. Yerelde derlemeden sonra geçici bir proje kopyasında `npm install --no-save playwright@1.56.1` ve `node smoke.cjs` çalıştırılabilir. Bu test sanal kamera ve mikrofon kullanır. Windows 11 üzerinde gerçek donanım için ayrıca kamera izinlerini, iki eli, mikrofonu, ses çıkışını ve Türkçe anlatımı deneyin.
