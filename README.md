# Sanal Gitar
Windows 11 x64 için kamera destekli gitar alıştırmaları. Parmak konumu, sanal teller, çok sesli nota ve akor tahmini ve Türkçe ders anlatımı. Kamera görüntüsü cihazda işlenir.

## Kullanım
Sanal-Gitar.exe dosyasını açın. Konsol penceresini açık bırakın. Kamerayı açın. Elime hizala ile hedef telin yüksekliğini ayarlayın. İşaret parmağınızı hedefe getirip başparmağınızla birleştirin, ardından açın. Alternatif olarak fareyle tıklayın. Sesli anlat düğmesi sistemdeki Türkçe konuşma desteğini kullanır. Sesler sentezlenir. Kamera ve mikrofon verileri cihazda işlenir.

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
