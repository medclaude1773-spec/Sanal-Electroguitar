# Sanal Gitar
Windows 11 x64 için kamera destekli gitar alıştırmaları. Parmak konumu, sanal teller, tek nota algılama ve Türkçe ders anlatımı. Kamera görüntüsü cihazda işlenir.

## Kullanım
Sanal-Gitar.exe dosyasını açın. Konsol penceresini açık bırakın. Kamerayı açın. Elime hizala ile hedef telin yüksekliğini ayarlayın. İşaret parmağınızı hedefe getirip başparmağınızla birleştirin, ardından açın. Alternatif olarak fareyle tıklayın. Sesli anlat düğmesi sistemdeki Türkçe konuşma desteğini kullanır. Sesler sentezlenir. Mikrofon yalnızca tek notayı tahmin eder.

## Kaynaktan derleme
Go 1.23 ve Node.js ile Windows PowerShell üzerinde proje dizininde çalıştırın.

```powershell
npm pack @mediapipe/hands@0.4.1675469240
mkdir -Force www/mp
tar -xzf mediapipe-hands-0.4.1675469240.tgz -C www/mp --strip-components=1
go build -trimpath -o Sanal-Gitar.exe main.go
```

MediaPipe Hands (Google, Apache 2.0) ve Go lisansları ektedir.
