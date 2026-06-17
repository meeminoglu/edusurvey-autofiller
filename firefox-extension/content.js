let currentMonthForConfig = new Date().getMonth() + 1;
let isBaharConfig = currentMonthForConfig >= 3 && currentMonthForConfig <= 8;

let anketAyarlari = {
    q1: isBaharConfig ? "2" : "1",
    q1Text: "",
    q2: "1",
    q3: "1",
    general: "6",
    last: "1",
    lastText: ""
};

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
        btnBaslat.style.display = "none";
        btnDuraklat.style.display = "block";
        btnAyar.disabled = true;
        statusBar.style.display = "block";

        isRunning = true;
        isPaused = false;
        startAutomation();
    });

    btnDuraklat.addEventListener("click", () => {
        if (isPaused) {
            isPaused = false;
            btnDuraklat.innerText = "Durdur";
            btnDuraklat.style.backgroundColor = "darkorange";
        } else {
            isPaused = true;
            btnDuraklat.innerText = "Devam Et";
            btnDuraklat.style.backgroundColor = "darkgreen";
        }
    });

    btnAyar.addEventListener("click", () => {
        let panel = document.getElementById("anket-ayar-paneli");
        if (panel) {
            let q1Select = document.getElementById("ayar-q1");
            let q1Text = document.getElementById("ayar-q1-text");
            if (q1Select && q1Text) {
                q1Text.style.display = q1Select.value === "99" ? "block" : "none";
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

    setTimeout(() => {
        let degerlendirBtn = findElementInFrames('a[id^="grdGenel_btnStartEva_"]');
        let anketTablosu = findElementInFrames('table[id^="grdAnketSorular_anketRadioList_"]');
        if (degerlendirBtn || anketTablosu || isRunning) {
            container.style.display = "flex";
        } else {
            container.style.display = "none";
            let panel = document.getElementById("anket-ayar-paneli");
            if (panel) panel.style.display = "none";
        }
    }, 1000);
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
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Yarıyıl (1. Soru):</label>
            <select id="ayar-q1" style="width:100%; padding: 5px; border-radius: 4px;">
                <!-- Seçenekler JavaScript ile döneme göre eklenecek -->
            </select>
            <input type="text" id="ayar-q1-text" placeholder="Lütfen yarıyıl belirtin..." style="width:100%; padding: 5px; border-radius: 4px; margin-top: 5px; display: none; box-sizing: border-box;">
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">AKTS Uyumu (2. ve 9. Soru):</label>
            <select id="ayar-q2" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1" selected>Evet</option>
                <option value="2">Hayır</option>
            </select>
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Devamsızlık (3. Soru):</label>
            <select id="ayar-q3" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1" selected>0 - 10%</option>
                <option value="2">11 - 20%</option>
                <option value="3">21 - 30%</option>
                <option value="4">31 - 40%</option>
                <option value="5">> 40%</option>
            </select>
        </div>
        <div style="margin-bottom: 10px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Genel (Diğer Tüm Sorular):</label>
            <select id="ayar-genel" style="width:100%; padding: 5px; border-radius: 4px;">
                <option value="1">Çok İyi</option>
                <option value="2">İyi</option>
                <option value="3">Orta</option>
                <option value="4">Kötü</option>
                <option value="5">Çok Kötü</option>
                <option value="6" selected>Yorumsuz</option>
            </select>
        </div>
        <div style="margin-bottom: 20px;">
            <label style="display:block; margin-bottom: 5px; font-weight: bold;">Yorumlar (Son Soru):</label>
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

    let isBahar = new Date().getMonth() + 1 >= 3 && new Date().getMonth() + 1 <= 8;
    let q1Select = document.getElementById("ayar-q1");

    if (isBahar) {
        q1Select.innerHTML = `
            <option value="2">2</option>
            <option value="4">4</option>
            <option value="6">6</option>
            <option value="8">8</option>
            <option value="10">10</option>
            <option value="99">Diğer</option>
        `;
    } else {
        q1Select.innerHTML = `
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="99">Diğer</option>
        `;
    }
    q1Select.value = anketAyarlari.q1;
    let q1Text = document.getElementById("ayar-q1-text");
    let lastSelect = document.getElementById("ayar-last");
    let lastText = document.getElementById("ayar-last-text");

    q1Select.addEventListener("change", (e) => {
        q1Text.style.display = e.target.value === "99" ? "block" : "none";
    });

    lastSelect.addEventListener("change", (e) => {
        lastText.style.display = e.target.value === "99" ? "block" : "none";
    });

    document.getElementById("ayar-kaydet").addEventListener("click", () => {
        let currentQ1 = document.getElementById("ayar-q1").value;
        let currentLast = document.getElementById("ayar-last").value;

        if (currentQ1 === "99" && q1Text.value.trim() === "") {
            alert("Lütfen 1. soru için 'Diğer' seçeneğine ait metni doldurun.");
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
        anketAyarlari.last = currentLast;
        anketAyarlari.lastText = lastText.value.trim();
        panel.style.display = "none";
    });

    document.getElementById("ayar-iptal").addEventListener("click", () => {
        document.getElementById("ayar-q1").value = anketAyarlari.q1;
        q1Text.value = anketAyarlari.q1Text;
        q1Text.style.display = anketAyarlari.q1 === "99" ? "block" : "none";

        document.getElementById("ayar-q2").value = anketAyarlari.q2;
        document.getElementById("ayar-q3").value = anketAyarlari.q3;
        document.getElementById("ayar-genel").value = anketAyarlari.general;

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

function startAutomation() {
    if (!isRunning) return;

    if (isPaused) {
        setTimeout(startAutomation, 1000);
        return;
    }

    let statusBar = document.getElementById("anket-status");
    if (statusBar) statusBar.innerText = "Anket aranıyor...";

    let degerlendirBtn = findElementInFrames('a[id^="grdGenel_btnStartEva_"]');

    if (!degerlendirBtn) {
        isRunning = false;
        isPaused = false;

        let btn = document.getElementById("anket-canavari-btn");
        let btnAyar = document.getElementById("anket-ayar-btn");
        let btnDuraklat = document.getElementById("anket-duraklat-btn");

        if (btn) {
            btn.style.display = "block";
            let container = btn.parentElement;
            if (container) container.style.display = "none";
        }
        if (btnDuraklat) btnDuraklat.style.display = "none";
        if (btnAyar) btnAyar.disabled = false;
        if (statusBar) statusBar.style.display = "none";

        return;
    }

    clickElement(degerlendirBtn);
    if (statusBar) statusBar.innerText = "Anketin açılması bekleniyor...";

    let checkModal = setInterval(() => {
        if (!isRunning) {
            clearInterval(checkModal);
            return;
        }
        if (isPaused) {
            if (statusBar && !statusBar.innerText.includes("Duraklatıldı")) {
                statusBar.innerText = "Duraklatıldı...";
            }
            return;
        }

        let kaydetBtn = findElementInFrames("#btnKaydet");

        if (kaydetBtn) {
            clearInterval(checkModal);
            if (statusBar) statusBar.innerText = "Cevaplar işaretleniyor...";

            let soruTablolari = findElementsInFrames('table[id^="grdAnketSorular_anketRadioList_"]');

            soruTablolari.forEach((table, index) => {
                let targetValue = anketAyarlari.general;
                let isQ1 = false;
                let isLast = false;

                if (index === 0) {
                    targetValue = anketAyarlari.q1;
                    isQ1 = true;
                } else if (index === 1) {
                    targetValue = anketAyarlari.q2;
                } else if (index === 2) {
                    targetValue = anketAyarlari.q3;
                } else if (index === 8) {
                    targetValue = anketAyarlari.q2;
                } else if (index === soruTablolari.length - 1) {
                    targetValue = anketAyarlari.last;
                    isLast = true;
                }

                let radio = table.querySelector(`input[type="radio"][value="${targetValue}"]`);

                if (!radio) {
                    radio = table.querySelector(`input[type="radio"][value="1"]`);
                }

                if (radio && !radio.checked) {
                    radio.click();
                }

                if (targetValue === "99" && (isQ1 || isLast)) {
                    let textBox = table.parentElement.querySelector("input[type='text'], textarea");
                    if (textBox) {
                        if (isQ1) textBox.value = anketAyarlari.q1Text;
                        else if (isLast) textBox.value = anketAyarlari.lastText;
                    }
                }
            });

            if (statusBar) statusBar.innerText = "Kaydet butonuna basıldı...";

            let guncelKaydetBtn = findElementInFrames("#btnKaydet");
            clickElement(guncelKaydetBtn);
            let waitClose = setInterval(() => {
                if (!isRunning) {
                    clearInterval(waitClose);
                    return;
                }
                if (isPaused) return;

                let currentKaydet = findElementInFrames("#btnKaydet");
                if (!currentKaydet) {
                    clearInterval(waitClose);

                    if (statusBar) statusBar.innerText = "Sonraki ankete geçiliyor...";
                    setTimeout(() => {
                        if (isRunning) startAutomation();
                    }, 500);
                }
            }, 500);
        }
    }, 500);
}

window.addEventListener("load", createStartButton);
