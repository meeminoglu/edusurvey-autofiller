// q1: formda yazan yarıyıl ("5" gibi) ya da "diger". Boşsa kullanıcı henüz seçmemiştir.
let anketAyarlari = {
    q1: "",
    q1Text: "",
    q2: "1",
    q3: "0-10",
    general: "6",
    memnuniyet: "3",
    last: "1",
    lastText: ""
};

const KONTROL_ARALIGI = 250;
const FORM_ACILMA_SURESI = 30000;
const KAYIT_SURESI = 30000;
const LISTE_SURESI = 10000;
const KARARLILIK_SURESI = 3000;
const AZAMI_DENEME = 2;

// Ders anketlerinin açıldığı pencerenin adresleri.
const ANKET_PENCERESI = /\/(eva_form_)?start\.aspx/i;

let isRunning = false;
let isPaused = false;

function createStartButton() {
    if (window !== window.top) return;

    let container = document.createElement("div");
    container.style.position = "fixed";
    container.style.top = "10px";
    container.style.right = "10px";
    container.style.zIndex = "9999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "5px";
    container.style.width = "220px";

    let statusBar = document.createElement("div");
    statusBar.id = "anket-status";
    statusBar.style.backgroundColor = "#222";
    statusBar.style.color = "#0f0";
    statusBar.style.padding = "8px";
    statusBar.style.borderRadius = "4px";
    statusBar.style.fontSize = "13px";
    statusBar.style.textAlign = "center";
    statusBar.style.display = "none";
    statusBar.style.fontWeight = "bold";
    statusBar.style.fontFamily = "monospace";

    let btnBaslat = document.createElement("button");
    btnBaslat.id = "anket-canavari-btn";
    btnBaslat.innerText = "Otomatik Doldurmayı Başlat";
    btnBaslat.style.padding = "10px 15px";
    btnBaslat.style.backgroundColor = "darkgreen";
    btnBaslat.style.color = "white";
    btnBaslat.style.border = "none";
    btnBaslat.style.cursor = "pointer";
    btnBaslat.style.borderRadius = "4px";

    let btnDuraklat = document.createElement("button");
    btnDuraklat.id = "anket-duraklat-btn";
    btnDuraklat.innerText = "Durdur";
    btnDuraklat.style.padding = "10px 15px";
    btnDuraklat.style.backgroundColor = "darkorange";
    btnDuraklat.style.color = "white";
    btnDuraklat.style.border = "none";
    btnDuraklat.style.cursor = "pointer";
    btnDuraklat.style.borderRadius = "4px";
    btnDuraklat.style.display = "none";

    let btnAyar = document.createElement("button");
    btnAyar.id = "anket-ayar-btn";
    btnAyar.innerText = "Cevapları Kişiselleştir";
    btnAyar.style.padding = "5px 10px";
    btnAyar.style.backgroundColor = "#0056b3";
    btnAyar.style.color = "white";
    btnAyar.style.border = "none";
    btnAyar.style.cursor = "pointer";
    btnAyar.style.borderRadius = "4px";

    btnBaslat.addEventListener("click", () => {
        // Yarıyıl yalnızca ders anketlerinde soruluyor.
        if (!anketAyarlari.q1 && findElementInFrames('a[id^="grdGenel_btnStartEva_"]')) {
            btnAyar.click();
            alert("Başlamadan önce yarıyılınızı seçip ayarları kaydedin.");
            return;
        }

        btnBaslat.style.display = "none";
        btnDuraklat.style.display = "block";
        btnAyar.disabled = true;
        statusBar.style.display = "block";
        statusBar.style.color = "#0f0";

        isRunning = true;
        isPaused = false;
        startAutomation();
    });

    btnDuraklat.addEventListener("click", () => {
        if (isPaused) {
            isPaused = false;
            btnDuraklat.innerText = "Durdur";
            btnDuraklat.style.backgroundColor = "darkorange";
            durumYaz(sonDurum);
        } else {
            isPaused = true;
            btnDuraklat.innerText = "Devam Et";
            btnDuraklat.style.backgroundColor = "darkgreen";
            statusBar.innerText = "Duraklatıldı...";
        }
    });

    btnAyar.addEventListener("click", () => {
        let panel = document.getElementById("anket-ayar-paneli");
        if (panel) {
            let q1Select = document.getElementById("ayar-q1");
            let q1Text = document.getElementById("ayar-q1-text");
            if (q1Select && q1Text) {
                q1Text.style.display = q1Select.value === "diger" ? "block" : "none";
            }

            let lastSelect = document.getElementById("ayar-last");
            let lastText = document.getElementById("ayar-last-text");
            if (lastSelect && lastText) {
                lastText.style.display = lastSelect.value === "99" ? "block" : "none";
            }
            panel.style.display = "block";
        }
    });

    container.appendChild(statusBar);
    container.appendChild(btnBaslat);
    container.appendChild(btnDuraklat);
    container.appendChild(btnAyar);
    document.body.appendChild(container);

    olusturAyarlarPaneli();

    // Liste geç yüklenebildiği veya menüden sonradan açılabildiği için sürekli kontrol edilir.
    dugmeleriGuncelle();
    setInterval(dugmeleriGuncelle, 1000);
}

function dugmeleriGuncelle() {
    let container = document.getElementById("anket-canavari-btn").parentElement;
    let anketVar = findElementInFrames('a[id^="grdGenel_btnStartEva_"], table[id^="grdAnketSorular_anketRadioList_"]');
    let goster = isRunning || sonucGosteriliyor || anketVar;

    container.style.display = goster ? "flex" : "none";
    if (!goster) {
        let panel = document.getElementById("anket-ayar-paneli");
        if (panel) panel.style.display = "none";
    }
}

function olusturAyarlarPaneli() {
    let panel = document.createElement("div");
    panel.id = "anket-ayar-paneli";
    panel.style.display = "none";
    panel.style.position = "fixed";
    panel.style.top = "50%";
    panel.style.left = "50%";
    panel.style.transform = "translate(-50%, -50%)";
    panel.style.backgroundColor = "white";
    panel.style.padding = "20px";
    panel.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";
    panel.style.zIndex = "10000";
    panel.style.borderRadius = "8px";
    panel.style.fontFamily = "sans-serif";
    panel.style.width = "400px";

    panel.innerHTML = `
        <h3 style="margin-top:0; border-bottom: 1px solid #ccc; padding-bottom: 10px;">Cevapları Kişiselleştir</h3>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Yarıyıl:</label>
            <select id="ayar-q1" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="" selected>Seçiniz...</option>
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option value="${n}">${n}</option>`).join("")}
                <option value="diger">Diğer</option>
            </select>
            <input type="text" id="ayar-q1-text" placeholder="Lütfen yarıyıl belirtin..." style="width:100%; padding: 5px; border-radius: 4px; margin-top: 5px; display: none; box-sizing: border-box;">
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">AKTS Uyumu:</label>
            <select id="ayar-q2" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1" selected>Evet</option>
                <option value="2">Hayır</option>
            </select>
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Devamsızlık:</label>
            <select id="ayar-q3" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="0-10" selected>0 - 10%</option>
                <option value="11-20">11 - 20%</option>
                <option value="21-30">21 - 30%</option>
                <option value="31-40">31 - 40%</option>
                <option value=">40">> 40%</option>
            </select>
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Ders Anketi Genel (Diğer Tüm Sorular):</label>
            <select id="ayar-genel" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1">Çok İyi</option>
                <option value="2">İyi</option>
                <option value="3">Orta</option>
                <option value="4">Kötü</option>
                <option value="5">Çok Kötü</option>
                <option value="6" selected>Yorumsuz</option>
            </select>
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Memnuniyet Anketi (Tüm Sorular):</label>
            <select id="ayar-memnuniyet" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="5">Kesinlikle Katılıyorum</option>
                <option value="4">Katılıyorum</option>
                <option value="3" selected>Fikrim Yok</option>
                <option value="2">Katılmıyorum</option>
                <option value="1">Kesinlikle Katılmıyorum</option>
            </select>
        </div>
        <div style="margin-bottom: 20px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Yorumlar:</label>
            <select id="ayar-last" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1" selected>Yorumum yok</option>
                <option value="99">Yorumlarım Var</option>
            </select>
            <textarea id="ayar-last-text" placeholder="Yorumunuzu buraya yazın..." style="width:100%; padding: 5px; border-radius: 4px; margin-top: 5px; display: none; box-sizing: border-box; resize: vertical;" rows="3"></textarea>
        </div>
        <div style="text-align: right;">
            <button id="ayar-kaydet" style="padding: 8px 15px; background-color: darkgreen; color: white; border: none; cursor: pointer; border-radius: 4px;">Ayarları Kaydet</button>
            <button id="ayar-iptal" style="padding: 8px 15px; background-color: gray; color: white; border: none; cursor: pointer; border-radius: 4px; margin-left: 5px;">Kapat</button>
        </div>
    `;

    document.body.appendChild(panel);

    let q1Select = document.getElementById("ayar-q1");
    q1Select.value = anketAyarlari.q1;
    let q1Text = document.getElementById("ayar-q1-text");
    let lastSelect = document.getElementById("ayar-last");
    let lastText = document.getElementById("ayar-last-text");

    q1Select.addEventListener("change", (e) => {
        q1Text.style.display = e.target.value === "diger" ? "block" : "none";
    });

    lastSelect.addEventListener("change", (e) => {
        lastText.style.display = e.target.value === "99" ? "block" : "none";
    });

    document.getElementById("ayar-kaydet").addEventListener("click", () => {
        let currentQ1 = document.getElementById("ayar-q1").value;
        let currentLast = document.getElementById("ayar-last").value;

        if (currentQ1 === "diger" && q1Text.value.trim() === "") {
            alert("Lütfen yarıyıl için 'Diğer' seçeneğine ait metni doldurun.");
            return;
        }
        if (currentLast === "99" && lastText.value.trim() === "") {
            alert("Lütfen son soru için yorumunuzu yazın.");
            return;
        }

        anketAyarlari.q1 = currentQ1;
        anketAyarlari.q1Text = q1Text.value.trim();
        anketAyarlari.q2 = document.getElementById("ayar-q2").value;
        anketAyarlari.q3 = document.getElementById("ayar-q3").value;
        anketAyarlari.general = document.getElementById("ayar-genel").value;
        anketAyarlari.memnuniyet = document.getElementById("ayar-memnuniyet").value;
        anketAyarlari.last = currentLast;
        anketAyarlari.lastText = lastText.value.trim();
        panel.style.display = "none";
    });

    document.getElementById("ayar-iptal").addEventListener("click", () => {
        document.getElementById("ayar-q1").value = anketAyarlari.q1;
        q1Text.value = anketAyarlari.q1Text;
        q1Text.style.display = anketAyarlari.q1 === "diger" ? "block" : "none";

        document.getElementById("ayar-q2").value = anketAyarlari.q2;
        document.getElementById("ayar-q3").value = anketAyarlari.q3;
        document.getElementById("ayar-genel").value = anketAyarlari.general;
        document.getElementById("ayar-memnuniyet").value = anketAyarlari.memnuniyet;

        document.getElementById("ayar-last").value = anketAyarlari.last;
        lastText.value = anketAyarlari.lastText;
        lastText.style.display = anketAyarlari.last === "99" ? "block" : "none";

        panel.style.display = "none";
    });
}

function getDocuments() {
    let docs = [document];
    try {
        let iframes = document.querySelectorAll("iframe, frame");
        for (let iframe of iframes) {
            try {
                if (iframe.contentDocument) {
                    docs.push(iframe.contentDocument);
                    let innerIframes = iframe.contentDocument.querySelectorAll("iframe, frame");
                    for (let inner of innerIframes) {
                        try {
                            if (inner.contentDocument) {
                                docs.push(inner.contentDocument);
                            }
                        } catch (e) { }
                    }
                }
            } catch (e) { }
        }
    } catch (e) { }
    return docs;
}

function findElementInFrames(selector) {
    let docs = getDocuments();
    for (let doc of docs) {
        let el = doc.querySelector(selector);
        if (el) return el;
    }
    return null;
}

function findElementsInFrames(selector) {
    let docs = getDocuments();
    let elements = [];
    for (let doc of docs) {
        let els = doc.querySelectorAll(selector);
        elements = elements.concat(Array.from(els));
    }
    return elements;
}

function clickElement(el) {
    if (!el) return;
    let href = el.getAttribute("href");

    if (href && href.startsWith("javascript:")) {
        let doc = el.ownerDocument;
        let form = doc.getElementById('form1') || doc.forms[0];
        let target = doc.getElementById('__EVENTTARGET');
        let arg = doc.getElementById('__EVENTARGUMENT');

        if (form && target && arg) {
            let eventTarget = "";
            let eventArgument = "";

            if (href.includes("__doPostBack")) {
                let m = href.match(/__doPostBack\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/);
                if (m) {
                    eventTarget = m[1];
                    eventArgument = m[2];
                }
            } else if (href.includes("WebForm_DoPostBackWithOptions")) {
                let m = href.match(/WebForm_PostBackOptions\(\s*['"]([^'"]+)['"]/);
                if (m) {
                    eventTarget = m[1];
                    eventArgument = "";
                }
            }

            if (eventTarget) {
                target.value = eventTarget;
                arg.value = eventArgument;

                let submitBtn = doc.createElement('input');
                submitBtn.type = 'submit';
                submitBtn.style.display = 'none';
                form.appendChild(submitBtn);
                submitBtn.click();
                submitBtn.remove();
                return;
            }
        }
    }

    el.click();
}

let sonDurum = "";
let sonucGosteriliyor = false;

// Kullanıcıya gösterilecek, otomasyonu durduran hatalar.
class AnketHatasi extends Error { }

function durumYaz(metin) {
    sonDurum = metin;
    let statusBar = document.getElementById("anket-status");
    if (statusBar && !isPaused) statusBar.innerText = metin;
}

// kosul() doğru bir değer döndürene kadar bekler, süre dolarsa null döndürür.
// Duraklatılmışken ne koşula bakılır ne de süre ilerler.
async function kosuluBekle(kosul, sure) {
    let gecen = 0;
    while (true) {
        if (!isPaused) {
            let sonuc = kosul();
            if (sonuc) return sonuc;
            if (gecen >= sure) return null;
            gecen += KONTROL_ARALIGI;
        }
        await new Promise(resolve => setTimeout(resolve, KONTROL_ARALIGI));
    }
}

// Koşul, ardışık kontrollerde KARARLILIK_SURESI boyunca sürerse true döndüren sayaç.
function kararlilikSayaci() {
    let gecen = 0;
    return (kosul) => {
        gecen = kosul ? gecen + KONTROL_ARALIGI : 0;
        return gecen >= KARARLILIK_SURESI;
    };
}

function metinAl(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
}

// Ders listesinin şu anki hali. Sayfa yenilenirken veya liste yokken null döner.
function listeyiOku() {
    let tablo = findElementInFrames("#grdGenel");
    if (!tablo || tablo.ownerDocument.readyState !== "complete") return null;

    let bekleyenler = Array.from(tablo.querySelectorAll('a[id^="grdGenel_btnStartEva_"]')).map(link => {
        let hucreler = Array.from(link.closest("tr").cells).filter(td => !td.contains(link)).map(metinAl);
        // Kalan satırların sırası değişebildiği için ders, satır numarasıyla değil içeriğiyle tanınır.
        return { link: link, anahtar: hucreler.join("|"), ad: hucreler.slice(1, 3).join(" ") };
    });
    return { tablo: tablo, bekleyenler: bekleyenler };
}

// Tamamen yüklenmiş ve henüz gönderilmemiş anket formu.
function acikFormuBul(gonderilenler) {
    let kaydetBtn = findElementInFrames("#btnKaydet");
    if (!kaydetBtn) return null;

    let doc = kaydetBtn.ownerDocument;
    if (doc.readyState !== "complete" || gonderilenler.has(doc)) return null;

    let sorular = Array.from(doc.querySelectorAll('table[id^="grdAnketSorular_anketRadioList_"]'));
    return sorular.length ? { doc: doc, kaydetBtn: kaydetBtn, sorular: sorular } : null;
}

function soruyuOku(tablo) {
    let secenekler = Array.from(tablo.querySelectorAll('input[type="radio"]')).map(radio => ({
        radio: radio,
        deger: radio.value,
        etiket: metinAl(radio.labels && radio.labels[0])
    }));
    let no = tablo.id.split("_").pop();
    return {
        metin: metinAl(tablo.ownerDocument.getElementById("grdAnketSorular_lblSoru_" + no)),
        secenekler: secenekler
    };
}

// Soruların sırası ve seçenek değerleri forma göre değişebildiği için soru, seçeneklerinden tanınır.
// Tanınmayan soruda null döner.
function cevabiBul(soru) {
    let secenekler = soru.secenekler;
    let diger = secenekler.find(s => s.deger === "99");
    let digerleri = secenekler.filter(s => s !== diger);
    let sec = (secenek, metin) => secenek ? { radio: secenek.radio, metin: metin } : null;

    // Yarıyıl: 2, 4, 6, 8, 10, Diğer
    if (digerleri.length > 1 && digerleri.every(s => /^\d+$/.test(s.etiket))) {
        if (anketAyarlari.q1 === "diger") return sec(diger, anketAyarlari.q1Text);
        // Seçilen yarıyıl formda yoksa "Diğer" alanına yazılır.
        return sec(digerleri.find(s => s.etiket === anketAyarlari.q1)) || sec(diger, anketAyarlari.q1);
    }

    // Devamsızlık: 0 - 10%, 11 - 20%, ...
    if (secenekler.length > 1 && secenekler.every(s => s.etiket.includes("%"))) {
        return sec(secenekler.find(s => s.etiket.replace(/[\s%]/g, "") === anketAyarlari.q3));
    }

    // Yorum: Yorumum yok / Yorumlarım
    if (secenekler.length === 2 && diger) {
        return anketAyarlari.last === "99" ? sec(diger, anketAyarlari.lastText) : sec(digerleri[0]);
    }

    // AKTS uyumu: Evet / Hayır
    if (secenekler.length === 2 && /^(evet|ja|yes)$/i.test(secenekler[0].etiket) && /AKTS|ECTS/i.test(soru.metin)) {
        return sec(secenekler[anketAyarlari.q2 === "1" ? 0 : 1]);
    }

    // Genel ölçek: en iyiden en kötüye 5 derece + yorumsuz
    if (secenekler.length === 6 && /yorum|angabe|kommentar|comment/i.test(secenekler[5].etiket)) {
        return sec(secenekler[Number(anketAyarlari.general) - 1]);
    }

    // Memnuniyet ölçeği: Kesinlikle Katılmıyorum ... Kesinlikle Katılıyorum
    if (secenekler.length === 5 && !diger) {
        let olumsuz = s => /değil|m[ıi]yorum|[ıi]myorum/i.test(s.etiket);
        let basiOlumsuz = secenekler.slice(0, 2).some(olumsuz);
        let sonuOlumsuz = secenekler.slice(3).some(olumsuz);
        let derece = Number(anketAyarlari.memnuniyet);
        // Ölçek formda olumsuzdan olumluya ya da tersine sıralanmış olabilir.
        if (basiOlumsuz && !sonuOlumsuz) return sec(secenekler[derece - 1]);
        if (sonuOlumsuz && !basiOlumsuz) return sec(secenekler[5 - derece]);
    }

    return null;
}

function formuDoldur(form) {
    form.sorular.forEach(tablo => {
        let soru = soruyuOku(tablo);
        if (!soru.secenekler.length) return;

        // Tanınmayan soruda ilk şık işaretlenir.
        let cevap = cevabiBul(soru) || { radio: soru.secenekler[0].radio };
        if (!cevap.radio.checked) cevap.radio.click();
        let textBox = tablo.parentElement.querySelector("input[type='text'], textarea");
        if (textBox) textBox.value = cevap.metin || "";
    });
}

function formuKaydet(form) {
    // Sayfadaki geri sayım 0'dan başlayınca form 1 sn sonra kendini yeniden gönderip
    // süren kaydı iptal edebiliyor. Etiket olmayınca geri sayım çalışmaz.
    let sayac = form.doc.getElementById("lblAnketSureZaman");
    if (sayac) sayac.remove();
    clickElement(form.kaydetBtn);
}

// Kaydet'e basıldıktan sonra her kontrolde çağrılır: "tamam", "basarisiz" ya da null (henüz belli değil).
function kayitTakibi(ders, oncekiTablo, dersKaldi, gonderilenler) {
    let formAcikKaldi = kararlilikSayaci();
    let dersHalaListede = kararlilikSayaci();
    let listeKapandi = kararlilikSayaci();

    return () => {
        let form = findElementInFrames("#btnKaydet");
        let liste = listeyiOku();
        let bekliyor = liste && liste.bekleyenler.some(d => d.anahtar === ders.anahtar);

        if (liste && !bekliyor && !form) return "tamam";
        // Ders anketleri bitince site doğrudan memnuniyet anketini açabilir.
        if (dogrudanFormuBul(gonderilenler)) return "tamam";
        // Son anketten sonra site listeyi kapatıp başka bir sayfaya geçiyor.
        if (listeKapandi(!form && !dersKaldi && !findElementInFrames("#grdGenel") && icSayfaHazir())) return "tamam";
        if (formAcikKaldi(acikFormuBul(gonderilenler))) return "basarisiz";
        if (dersHalaListede(!form && bekliyor && liste.tablo !== oncekiTablo)) return "basarisiz";
        return null;
    };
}

function icSayfaHazir() {
    let docs = getDocuments().slice(1).filter(doc => doc.URL !== "about:blank");
    return docs.length > 0 && docs.every(doc => doc.readyState === "complete");
}

async function dersiDegerlendir(ders, dersKaldi) {
    let gonderilenler = new WeakSet();

    for (let deneme = 1; deneme <= AZAMI_DENEME; deneme++) {
        // İlk denemede form açık kaldıysa yeniden açmaya gerek yok.
        if (!acikFormuBul(gonderilenler)) {
            let liste = await kosuluBekle(listeyiOku, LISTE_SURESI);
            let guncel = liste && liste.bekleyenler.find(d => d.anahtar === ders.anahtar);
            if (liste && !guncel) return;
            if (!guncel) continue;
            durumYaz("Anketin açılması bekleniyor...");
            clickElement(guncel.link);
        }

        let form = await kosuluBekle(() => acikFormuBul(gonderilenler), FORM_ACILMA_SURESI);
        if (!form) continue;

        durumYaz("Cevaplar işaretleniyor...");
        formuDoldur(form);
        let oncekiTablo = findElementInFrames("#grdGenel");
        gonderilenler.add(form.doc);
        formuKaydet(form);
        durumYaz("Kaydedilmesi bekleniyor...");

        let sonuc = await kosuluBekle(kayitTakibi(ders, oncekiTablo, dersKaldi, gonderilenler), KAYIT_SURESI);
        if (sonuc === "tamam") return;
    }

    throw new AnketHatasi(`${ders.ad} ${AZAMI_DENEME} denemede kaydedilemedi. Sayfayı yenileyip tekrar deneyin.`);
}

// Ders listesi olmadan doğrudan sayfada açılan anket (ör. memnuniyet anketi).
function dogrudanFormuBul(gonderilenler) {
    let form = acikFormuBul(gonderilenler);
    return form && !ANKET_PENCERESI.test(form.doc.URL) ? form : null;
}

function formKimligi(form) {
    let sorular = Array.from(form.doc.querySelectorAll('[id^="grdAnketSorular_lblSoru_"]')).map(metinAl);
    return [metinAl(form.doc.getElementById("lblAnketTitle")), ...sorular].join("|");
}

// Sitenin formun altına yazdığı sonuç ya da hata mesajı.
function siteMesaji() {
    return metinAl(findElementInFrames("#lblSonuc"));
}

function sunucuHatasiVar() {
    return getDocuments().slice(1).some(doc => /runtime error|server error|sunucu hatası/i.test(doc.title));
}

function dogrudanKayitTakibi(kimlik, gonderilenler) {
    let ayniFormKaldi = kararlilikSayaci();
    let formKapandi = kararlilikSayaci();

    return () => {
        if (sunucuHatasiVar()) return "basarisiz";

        let form = dogrudanFormuBul(gonderilenler);
        // Kayıttan sonra sıradaki başka bir anket açılabilir.
        if (form && formKimligi(form) !== kimlik) return "tamam";
        if (ayniFormKaldi(form)) return "basarisiz";
        if (formKapandi(!findElementInFrames("#btnKaydet") && icSayfaHazir())) return "tamam";
        return null;
    };
}

async function dogrudanAnketiDoldur(form) {
    let kimlik = formKimligi(form);
    let baslik = form.doc.getElementById("lblAnketTitle");
    let ad = baslik ? baslik.innerText.trim().split("\n")[0] : "Anket";
    let gonderilenler = new WeakSet();

    for (let deneme = 1; form && deneme <= AZAMI_DENEME; deneme++) {
        durumYaz("Cevaplar işaretleniyor...");
        formuDoldur(form);
        gonderilenler.add(form.doc);
        formuKaydet(form);
        durumYaz("Kaydedilmesi bekleniyor...");

        let sonuc = await kosuluBekle(dogrudanKayitTakibi(kimlik, gonderilenler), KAYIT_SURESI);
        if (sonuc === "tamam") return;
        form = dogrudanFormuBul(gonderilenler);
    }

    throw new AnketHatasi(`"${ad}" kaydedilemedi. ${siteMesaji() || "Sayfayı yenileyip tekrar deneyin."}`);
}

// Sıradaki anketi bulur. Sayfa oturduğu halde anket yoksa boş nesne döner.
function siradakiAnketTakibi() {
    let anketYok = kararlilikSayaci();

    return () => {
        let form = dogrudanFormuBul(new WeakSet());
        if (form) return { form: form };

        let liste = listeyiOku();
        if (liste && liste.bekleyenler.length) return { dersler: liste.bekleyenler };

        return anketYok(icSayfaHazir()) ? {} : null;
    };
}

async function startAutomation() {
    let tamamlanan = 0;
    let hata = null;
    sonucGosteriliyor = false;

    try {
        // Form kendini yenilerken düğmeleri kısa süre kaybolur, bu yüzden pencerenin adresine bakılır.
        if (getDocuments().some(doc => ANKET_PENCERESI.test(doc.URL))) {
            throw new AnketHatasi("Önce açık olan anket penceresini kapatın.");
        }

        while (true) {
            durumYaz("Anket aranıyor...");
            let anket = await kosuluBekle(siradakiAnketTakibi(), LISTE_SURESI);

            if (anket && anket.form) {
                await dogrudanAnketiDoldur(anket.form);
            } else if (anket && anket.dersler) {
                if (!anketAyarlari.q1) {
                    throw new AnketHatasi("Ders anketleri için önce yarıyılınızı seçin.");
                }
                await dersiDegerlendir(anket.dersler[0], anket.dersler.length > 1);
            } else {
                break;
            }
            tamamlanan++;
        }
    } catch (e) {
        hata = e instanceof AnketHatasi ? e.message : "Beklenmeyen hata: " + e.message;
        console.error("EduSurvey AutoFill:", e);
    }

    otomasyonuBitir(tamamlanan, hata);
}

function otomasyonuBitir(tamamlanan, hata) {
    isRunning = false;
    isPaused = false;

    let btnDuraklat = document.getElementById("anket-duraklat-btn");
    btnDuraklat.style.display = "none";
    btnDuraklat.innerText = "Durdur";
    btnDuraklat.style.backgroundColor = "darkorange";
    document.getElementById("anket-canavari-btn").style.display = "block";
    document.getElementById("anket-ayar-btn").disabled = false;

    let statusBar = document.getElementById("anket-status");
    statusBar.style.color = hata ? "#f66" : "#0f0";
    durumYaz(hata ? `${hata} (Tamamlanan: ${tamamlanan})` : `Bitti. Tamamlanan anket: ${tamamlanan}`);
    sonucGosteriliyor = true;

    if (!hata) {
        setTimeout(() => {
            if (isRunning) return;
            sonucGosteriliyor = false;
            statusBar.style.display = "none";
        }, 10000);
    }
}

// Eklenti sayfanın load olayından sonra da yüklenebilir.
if (document.readyState === "complete") {
    createStartButton();
} else {
    window.addEventListener("load", createStartButton);
}
