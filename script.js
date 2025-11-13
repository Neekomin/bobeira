document.addEventListener('DOMContentLoaded', () => {

    // NOVO CÓDIGO FIREBASE: Configuração e Funções de Autenticação
    // ⚠️ ATUALIZE ESTE BLOCO COM O SEU PRÓPRIO CÓDIGO firebaseConfig DO CONSOLE!
    const firebaseConfig = {
        apiKey: "AIzaSyDkZ-uSNFZoC4TG9rTLjEOqHqseu9ifMxE",
        authDomain: "tcc-main-5b770.firebaseapp.com",
        projectId: "tcc-main-5b770",
        storageBucket: "tcc-main-5b770.firebasestorage.app",
        messagingSenderId: "537196083988",
        appId: "1:537196083988:web:01dd1398ffac8f362c2001",
        measurementId: "G-15VPN59Z2G"
    };

    // Inicializa o Firebase e a Autenticação
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    // NOVO: Inicializa o Firestore Database
    const db = firebase.firestore(); 

    // --- Variáveis de API e Seletores ---
    const REALMS_URL = 'https://ddragon.leagueoflegends.com/realms/br.json'; // Pega a versão do patch do servidor BR
    const BASE_DDRAGON_URL = 'https://ddragon.leagueoflegends.com/cdn/';
    const itemListContainer = document.getElementById('item-list');
    const championListContainer = document.getElementById('campeoes-section');
    const mainElement = document.querySelector('main');

    // Variáveis para a navegação
    const navButtons = document.querySelectorAll('.nav-button');
    const contentSections = document.querySelectorAll('.content-section');

    // --- Referências de Elementos de Autenticação ---
    const authSection = document.getElementById('auth-section');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const loginButton = document.getElementById('btn-login');
    const registerButton = document.getElementById('btn-cadastro');
    const logoutButton = document.getElementById('btn-logout');
    const errorMessageElement = document.getElementById('auth-error-message');
    const userInfoElement = document.getElementById('user-info');
    const loggedUserEmailElement = document.getElementById('logged-user-email');

    let currentDDragonVersion = '';
    let championDataCache = {}; // Cache para armazenar dados completos dos campeões
    let allItemsData = []; // Armazenar todos os dados dos itens aqui
    let allChampionsData = []; // Armazenar todos os dados dos campeões aqui

    // --- NOVO: Dados das Regiões (Manual) ---
    const regionsData = [
        {
            id: 'demacia',
            name: 'Demacia',
            img: 'https://support-legendsofruneterra.riotgames.com/hc/article_attachments/360086568634/DemaciaCrest.png',
            desc: 'Demacia é um reino forte e leal com uma história militar de prestígio. O povo de Demacia sempre valorizou os ideais de justiça, honra e dever, e o reino é conhecido por sua aversão à magia, vendo-a como uma ameaça à estabilidade. Apesar disso, novas gerações questionam essas antigas tradições.'
        },
        {
            id: 'noxus',
            name: 'Noxus',
            img: 'https://support-legendsofruneterra.riotgames.com/hc/article_attachments/360087741353',
            desc: 'Noxus é um império poderoso com uma reputação assustadora. Para os que vivem além de suas fronteiras, Noxus é brutal e expansionista, mas para os que olham além de seu exterior bélico, veem uma sociedade inclusiva onde a força e o talento são respeitados acima de tudo, independentemente de linhagem nobre.'
        },
        {
            id: 'ionia',
            name: 'Ionia',
            img: 'https://support-legendsofruneterra.riotgames.com/hc/article_attachments/360084978314',
            desc: 'Conhecida como as Primeiras Terras, Ionia é uma terra de beleza intocada e magia natural. Seus habitantes vivem em assentamentos dispersos, buscando viver em harmonia e equilíbrio com o mundo espiritual que permeia sua província. A guerra contra Noxus, porém, abalou esse equilíbrio.'
        },
        {
            id: 'freljord',
            name: 'Freljord',
            img: 'https://static1-us.millenium.gg/articles/8/70/98/@/73308-freljord-crest-icon-article_m-1.png',
            desc: 'Freljord é um lugar impiedoso e gelado. Ali, as pessoas nascem guerreiras, e devem perseverar contra todas as probabilidades. Três grandes tribos lutam pelo controle desta terra congelada: os Avarosianos de Ashe, a Garra do Inverno de Sejuani e os Praeglacius de Lissandra.'
        },
        {
            id: 'piltover',
            name: 'Piltover',
            img: 'https://universe.leagueoflegends.com/images/piltover_crest_icon.png',
            desc: 'Piltover é uma cidade próspera e progressiva, cujo poder e influência estão em ascensão. É o centro cultural de Valoran, onde a arte, o artesanato, o comércio e a inovação andam de mãos dadas. Seu poder não vem da força militar, mas do comércio e da tecnologia Hextech.'
        },
        {
            id: 'zaun',
            name: 'Zaun',
            img: 'https://universe.leagueoflegends.com/images/zaun_crest_icon.png',
            desc: 'Zaun é um distrito grande e subterrâneo, situado nos cânions e vales profundos que atravessam Piltover. É uma cidade poluída e perigosa, mas cheia de vida e inovação desenfreada (e muitas vezes antiética com a Quimtech), servindo como o espelho sombrio da cidade acima.'
        },
        {
            id: 'shadow_isles',
            name: 'Ilhas das Sombras',
            img: 'https://support-legendsofruneterra.riotgames.com/hc/article_attachments/360086160273/ShadowIslesCrest.png',
            desc: 'Uma terra amaldiçoada por uma catástrofe mágica antiga conhecida como A Ruína. A Névoa Negra envolve permanentemente as ilhas, e a própria terra é corrompida por feitiçaria sombria. Aqueles que perecem ali estão condenados a vagar como espectros por toda a eternidade.'
        },
        {
            id: 'shurima',
            name: 'Shurima',
            img: 'https://universe.leagueoflegends.com/images/shurima_crest_icon.png',
            desc: 'O império de Shurima já foi uma civilização próspera que abrangia um continente inteiro. Caído em ruínas há milênios após a falha na Ascensão de Azir, suas lendas e deuses-guerreiros Ascensionados estão retornando, e a cidade dourada ergueu-se novamente das areias.'
        },
        {
            id: 'targon',
            name: 'Monte Targon',
            img: 'https://universe.leagueoflegends.com/images/mt_targon_crest_icon.png',
            desc: 'O Monte Targon é o pico mais alto de Runeterra, um local de adoração religiosa e mitos. Lendas dizem que aqueles que sobrevivem à escalada até o cume encontram seres celestiais e podem ser escolhidos para se tornarem Aspectos, portadores de poderes estelares.'
        },
        {
            id: 'bilgewater',
            name: 'Águas de Sentina',
            img: 'https://support-legendsofruneterra.riotgames.com/hc/article_attachments/360068133113/BilgewaterCrest.png',
            desc: 'Águas de Sentina é uma cidade portuária sem lei, lar de caçadores de monstros, gangues de cais e contrabandistas de todo o mundo conhecido. Aqui, fortunas são feitas e ambições destruídas num piscar de olhos.'
        }
    ];

    // --- Mapa de Tradução de Classes (Tags) ---
    const TAGS_TRANSLATION = {
        'Fighter': 'Lutador',
        'Tank': 'Tanque',
        'Mage': 'Mago',
        'Assassin': 'Assassino',
        'Support': 'Suporte',
        'Marksman': 'Atirador'
    };

    // --- Lógica de Navegação SPA ---

    // Desbloqueia o botão de Campeões ao carregar o script
    const campeoesButton = document.querySelector('.nav-button[data-target="campeoes-section"]');
    if (campeoesButton) {
        campeoesButton.disabled = false;
        campeoesButton.textContent = 'Campeões';
    }

    function hideAllSections() {
        contentSections.forEach(section => {
            section.style.display = 'none';
        });
        // Esconde também a seção de detalhes do campeão, se estiver visível
        const detailSection = document.getElementById('champion-detail-section');
        if (detailSection) {
            detailSection.style.display = 'none';
        }
    }

    function showSection(targetId) {
        hideAllSections();

        // 2. Mostra a seção desejada
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.style.display = 'block';
        }

        // 3. Atualiza o estado "ativo" dos botões
        navButtons.forEach(button => {
            button.classList.remove('active');
            if (button.getAttribute('data-target') === targetId) {
                button.classList.add('active');
            }
        });

        // 4. Lógica de carregamento condicional
        if (targetId === 'itens-section' && !targetSection.getAttribute('data-loaded')) {
            if (currentDDragonVersion) {
                loadItems(currentDDragonVersion);
                targetSection.setAttribute('data-loaded', 'true');
            } else {
                getLatestVersionAndLoadAPI(targetSection, 'item');
            }
        }

        if (targetId === 'campeoes-section' && !targetSection.getAttribute('data-loaded')) {
            if (currentDDragonVersion) {
                loadChampions(currentDDragonVersion);
                targetSection.setAttribute('data-loaded', 'true');
            } else {
                getLatestVersionAndLoadAPI(targetSection, 'champion');
            }
        }

        // NOVO: Carrega as regiões se for a seção correta
        if (targetId === 'regioes-section') {
            renderRegions();
        }
    }

    // Adiciona o Event Listener para cada botão
    navButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            const targetId = event.currentTarget.getAttribute('data-target');

            if (!event.currentTarget.disabled) {
                showSection(targetId);
            } else {
                alert("A seção está em desenvolvimento!");
            }
        });
    });

    // Função de Tratamento de Erros (Opcional, mas útil)
    function formatFirebaseError(code) {
        switch (code) {
            case 'auth/invalid-email':
                return 'O formato do e-mail é inválido.';
            case 'auth/user-not-found':
            case 'auth/wrong-password':
                return 'E-mail ou senha incorretos.';
            case 'auth/email-already-in-use':
                return 'Este e-mail já está em uso.';
            case 'auth/weak-password':
                return 'A senha deve ter pelo menos 6 caracteres.';
            default:
                return 'Ocorreu um erro desconhecido. Código: ' + code;
        }
    }

    // ----------------------------------------------------
    // 1. FUNÇÕES DE AUTENTICAÇÃO (Cadastro com Firestore)
    // ----------------------------------------------------

    registerButton.addEventListener('click', () => {
        const email = emailInput.value;
        const password = passwordInput.value;
        errorMessageElement.textContent = '';

        // 1. Tenta criar o usuário com e-mail e senha (Authentication)
        auth.createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // Sucesso! Obtém o objeto do usuário recém-criado
                const user = userCredential.user;

                // 2. NOVO: Armazena dados adicionais no Firestore
                // Usa o UID do usuário como ID do documento para linkar com a Auth
                return db.collection("users").doc(user.uid).set({
                    email: user.email,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    // Você pode adicionar outros campos customizados aqui.
                    // Exemplo: nickname: 'Conjurador'
                });
            })
            .then(() => {
                // O código só chega aqui se o Auth e o Firestore forem bem-sucedidos
                errorMessageElement.textContent = "✅ Cadastro e salvamento de dados realizados com sucesso!";
            })
            .catch((error) => {
                errorMessageElement.textContent = "❌ Erro: " + formatFirebaseError(error.code);
                console.error("Erro de Cadastro:", error);
            });
    });

    loginButton.addEventListener('click', () => {
        const email = emailInput.value;
        const password = passwordInput.value;
        errorMessageElement.textContent = '';

        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                errorMessageElement.textContent = "✅ Login realizado com sucesso! Redirecionando...";
            })
            .catch((error) => {
                errorMessageElement.textContent = "❌ Erro: " + formatFirebaseError(error.code);
                console.error("Erro de Login:", error);
            });
    });

    logoutButton.addEventListener('click', () => {
        auth.signOut()
            .then(() => {
                errorMessageElement.textContent = "✅ Você saiu da conta.";
                emailInput.value = '';
                passwordInput.value = '';
            })
            .catch((error) => {
                errorMessageElement.textContent = "❌ Erro ao sair da conta.";
                console.error("Erro de Logout:", error);
            });
    });

    // ----------------------------------------------------
    // 2. OBSERVADOR DE ESTADO (Controla a exibição da interface)
    // ----------------------------------------------------
    auth.onAuthStateChanged((user) => {
        const mainNav = document.getElementById('main-nav');

        // Esconde TODAS as seções para re-exibir corretamente
        contentSections.forEach(section => section.style.display = 'none');

        // Se o usuário estiver logado
        if (user) {
            loggedUserEmailElement.textContent = user.email;
            document.getElementById('login-form-container').style.display = 'none';
            userInfoElement.style.display = 'block';

            // Mostra o menu de navegação e a seção inicial (Runeterra)
            mainNav.style.display = 'flex';
            showSection('runeterra-section');

        } else {
            // Se o usuário NÃO estiver logado
            mainNav.style.display = 'none';
            document.getElementById('login-form-container').style.display = 'block';
            userInfoElement.style.display = 'none';

            // Exibe APENAS a seção de autenticação
            authSection.style.display = 'block';
        }
    });

    // --- Lógica das Regiões (Renderização e Modal) ---
    const regionsContainer = document.getElementById('regions-grid');
    const regionModal = document.getElementById('region-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');

    function renderRegions() {
        // Verifica se já foi renderizado para não duplicar
        if (regionsContainer.innerHTML.trim() !== '') return;

        let html = '';
        regionsData.forEach(region => {
            html += `
                <div class="region-card" data-id="${region.id}">
                    <img src="${region.img}" alt="Brasão de ${region.name}">
                    <h3>${region.name}</h3>
                </div>
            `;
        });
        regionsContainer.innerHTML = html;

        // Adiciona evento de clique nos cards gerados
        document.querySelectorAll('.region-card').forEach(card => {
            card.addEventListener('click', () => {
                const regionId = card.getAttribute('data-id');
                const region = regionsData.find(r => r.id === regionId);
                openRegionModal(region);
            });
        });
    }

    function openRegionModal(region) {
        modalImg.src = region.img;
        modalTitle.textContent = region.name;
        modalDesc.textContent = region.desc;
        regionModal.style.display = 'block'; // Mostra o modal
    }

    // Fechar o modal ao clicar no X
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            regionModal.style.display = 'none';
        });
    }

    // Fechar o modal ao clicar fora da caixa de conteúdo (fundo preto)
    window.addEventListener('click', (event) => {
        if (event.target === regionModal) {
            regionModal.style.display = 'none';
        }
    });

    // --- Lógica da API (Itens e Campeões) ---

    function cleanDescription(description) {
        return description.replace(/<[^>]*>/g, '').trim();
    }

    function translateTags(tags) {
        return tags.map(tag => TAGS_TRANSLATION[tag] || tag).join(' / ');
    }

    async function getLatestVersionAndLoadAPI(targetSection, dataType) {
        let loadingText = dataType === 'item' ? 'itens' : 'campeões';
        let container = dataType === 'item' ? itemListContainer : championListContainer;

        container.innerHTML = `<h2>Buscando a versão mais recente do jogo para ${loadingText}...</h2>`;

        try {
            const response = await fetch(REALMS_URL);
            const data = await response.json();

            currentDDragonVersion = data.n.item;

            if (dataType === 'item') {
                loadItems(currentDDragonVersion);
            } else if (dataType === 'champion') {
                loadChampions(currentDDragonVersion);
            }

            targetSection.setAttribute('data-loaded', 'true');

        } catch (error) {
            console.error('Erro ao buscar a versão da API:', error);
            container.innerHTML = `<h2>Erro ao Carregar ${loadingText.toUpperCase()}</h2><p>Não foi possível obter a versão mais recente do jogo. Tente novamente mais tarde.</p>`;
        }
    }

    async function loadItems(version) {
        const ITEM_DATA_URL = `${BASE_DDRAGON_URL}${version}/data/pt_BR/item.json`;
        itemListContainer.innerHTML = `<h2>Carregando TODOS os Itens (Versão: ${version})...</h2>`;

        try {
            const response = await fetch(ITEM_DATA_URL);
            const data = await response.json();

            const uniqueNames = new Set();
            allItemsData = Object.values(data.data)
                .filter(item => item.maps && item.maps["11"])
                .filter(item => item.gold && item.gold.total > 0)
                .filter(item => {
                    if (uniqueNames.has(item.name)) {
                        return false;
                    } else {
                        uniqueNames.add(item.name);
                        return true;
                    }
                });

            renderItems(allItemsData, version, 'alphabetical-asc');
            setupItemSorting(version);

        } catch (error) {
            console.error('Erro ao buscar dados dos itens:', error);
            itemListContainer.innerHTML = '<h2>Erro ao Carregar Itens</h2><p>Não foi possível buscar os dados dos itens com a versão atual.</p>';
        }
    }

    function setupItemSorting(version) {
        const existingControls = itemListContainer.querySelector('#sort-options-container');
        if (existingControls) existingControls.remove();

        const sortControlsHtml = `
            <div id="sort-options-container" style="margin-bottom: 20px; padding: 15px; border: 1px dashed var(--cor-secundaria); border-radius: 5px; background-color: #252541;">
                <h3 style="color: var(--cor-destaque); margin-bottom: 10px; font-size: 1.2em;">Ordenar Itens:</h3>
                <div id="sort-options" style="display: flex; gap: 15px; flex-wrap: wrap;">
                    <button class="nav-button sort-button" data-sort="alphabetical-asc">Nome (A-Z)</button>
                    <button class="nav-button sort-button" data-sort="alphabetical-desc">Nome (Z-A)</button>
                    <button class="nav-button sort-button" data-sort="value-asc">Valor (Crescente)</button>
                    <button class="nav-button sort-button" data-sort="value-desc">Valor (Decrescente)</button>
                </div>
            </div>
        `;

        const existingTitle = itemListContainer.querySelector('h2');
        if (existingTitle) {
            existingTitle.insertAdjacentHTML('afterend', sortControlsHtml);
        } else {
            itemListContainer.insertAdjacentHTML('afterbegin', sortControlsHtml);
        }

        document.querySelectorAll('.sort-button').forEach(button => {
            button.addEventListener('click', (event) => {
                const sortType = event.currentTarget.getAttribute('data-sort');
                renderItems(allItemsData, version, sortType);
                document.querySelectorAll('.sort-button').forEach(btn => btn.classList.remove('active'));
                event.currentTarget.classList.add('active');
            });
        });

        document.querySelector('.sort-button[data-sort="alphabetical-asc"]').classList.add('active');
    }

    function renderItems(items, version, sortType) {
        const ITEM_IMAGE_URL = `${BASE_DDRAGON_URL}${version}/img/item/`;
        let sortedItems = [...items];

        switch (sortType) {
            case 'value-asc':
                sortedItems.sort((a, b) => (a.gold?.total || 0) - (b.gold?.total || 0));
                break;
            case 'value-desc':
                sortedItems.sort((a, b) => (b.gold?.total || 0) - (a.gold?.total || 0));
                break;
            case 'alphabetical-desc':
                sortedItems.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'alphabetical-asc':
            default:
                sortedItems.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        let itemsHtml = '';
        sortedItems.forEach(item => {
            const imageUrl = ITEM_IMAGE_URL + item.image.full;
            const summary = cleanDescription(item.description);
            const plaintext = item.plaintext || 'Sem estatísticas detalhadas disponíveis.';
            const goldTotal = item.gold && item.gold.total ? item.gold.total : 'N/A';
            const goldInfo = goldTotal !== 'N/A' ? `Custo Total: ${goldTotal} de Ouro` : 'Custo não especificado.';

            itemsHtml += `
                <div class="item-card">
                    <div class="item-header">
                        <img src="${imageUrl}" alt="Ícone ${item.name}" class="item-icon" onerror="this.onerror=null; this.src='https://via.placeholder.com/32x32?text=NA'">
                        <h3>${item.name}</h3>
                    </div>
                    <div class="item-details">
                        <p class="item-summary">${summary}</p>
                        <div class="item-stats">
                            <p><strong>Efeitos Principais:</strong></p>
                            <p>${plaintext}</p>
                            <p style="margin-top: 10px;">${goldInfo}</p>
                        </div>
                    </div>
                </div>
            `;
        });

        let contentOnlyContainer = document.getElementById('item-list-content');
        if (!contentOnlyContainer) {
            itemListContainer.insertAdjacentHTML('beforeend', `<div id="item-list-content"></div>`);
            contentOnlyContainer = document.getElementById('item-list-content');
        }
        contentOnlyContainer.innerHTML = itemsHtml;

        const currentTitle = itemListContainer.querySelector('h2');
        if (currentTitle) {
            currentTitle.textContent = `Catálogo Completo de Itens (Total: ${items.length}, Versão ${version})`;
        } else {
            itemListContainer.insertAdjacentHTML('afterbegin', `<h2>Catálogo Completo de Itens (Total: ${items.length}, Versão ${version})</h2>`);
        }
    }

    async function loadChampions(version) {
        const CHAMPION_DATA_URL = `${BASE_DDRAGON_URL}${version}/data/pt_BR/champion.json`;
        championListContainer.innerHTML = `<h2>Carregando Lista Completa de Campeões (Versão: ${version})...</h2>`;

        try {
            const response = await fetch(CHAMPION_DATA_URL);
            const data = await response.json();
            allChampionsData = Object.values(data.data);
            renderChampionList(allChampionsData, version, 'alphabetical-asc', 'all');
            setupChampionSorting(version);

        } catch (error) {
            console.error('Erro ao buscar dados dos campeões:', error);
            championListContainer.innerHTML = '<h2>Erro ao Carregar Campeões</h2><p>Não foi possível buscar os dados dos campeões com a versão atual.</p>';
        }
    }

    function setupChampionSorting(version) {
        const existingControls = championListContainer.querySelector('#champion-filter-and-sort-container');
        if (existingControls) existingControls.remove();

        const classOptions = Object.entries(TAGS_TRANSLATION)
            .map(([key, value]) => `<option value="${key}">${value}</option>`)
            .join('');

        const filterAndSortControlsHtml = `
            <div id="champion-filter-and-sort-container" style="margin-bottom: 20px; padding: 15px; border: 1px dashed var(--cor-secundaria); border-radius: 5px; background-color: #2e354a;">
                <h3 style="color: var(--cor-destaque); margin-bottom: 10px; font-size: 1.2em;">Filtros e Ordenação:</h3>
                <div style="display: flex; gap: 15px; flex-wrap: wrap; align-items: center;">
                    <label for="champion-class-filter" style="color: var(--cor-texto);">Filtrar por Classe:</label>
                    <select id="champion-class-filter" class="nav-button" style="padding: 10px; border-radius: 5px; background-color: var(--cor-secundaria); color: var(--cor-texto); border: none; cursor: pointer;">
                        <option value="all">Todas as Classes</option>
                        ${classOptions}
                    </select>
                    <button class="nav-button champion-sort-button" data-sort="alphabetical-asc">Nome (A-Z)</button>
                    <button class="nav-button champion-sort-button" data-sort="alphabetical-desc">Nome (Z-A)</button>
                </div>
            </div>
        `;

        const existingTitle = championListContainer.querySelector('h2');
        if (existingTitle) {
            existingTitle.insertAdjacentHTML('afterend', filterAndSortControlsHtml);
        } else {
            championListContainer.insertAdjacentHTML('afterbegin', filterAndSortControlsHtml);
        }

        document.getElementById('champion-class-filter').addEventListener('change', (event) => {
            const filterClass = event.target.value;
            const currentSort = document.querySelector('.champion-sort-button.active')?.getAttribute('data-sort') || 'alphabetical-asc';
            renderChampionList(allChampionsData, version, currentSort, filterClass);
        });

        document.querySelectorAll('.champion-sort-button').forEach(button => {
            button.addEventListener('click', (event) => {
                const sortType = event.currentTarget.getAttribute('data-sort');
                const currentFilter = document.getElementById('champion-class-filter').value;
                renderChampionList(allChampionsData, version, sortType, currentFilter);
                document.querySelectorAll('.champion-sort-button').forEach(btn => btn.classList.remove('active'));
                event.currentTarget.classList.add('active');
            });
        });

        document.querySelector('.champion-sort-button[data-sort="alphabetical-asc"]').classList.add('active');
    }

    function renderChampionList(champions, version, sortType, filterClass = 'all') {
        const CHAMPION_SQUARE_IMAGE_URL = `${BASE_DDRAGON_URL}${version}/img/champion/`;
        let filteredChampions = [...champions];

        if (filterClass !== 'all') {
            filteredChampions = filteredChampions.filter(champion => champion.tags.includes(filterClass));
        }

        switch (sortType) {
            case 'alphabetical-desc':
                filteredChampions.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'alphabetical-asc':
            default:
                filteredChampions.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        let championsHtml = `
            <div id="champion-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 20px; text-align: center;">
        `;

        if (filteredChampions.length === 0) {
            championsHtml = `<p style="text-align: center; color: var(--cor-secundaria); font-size: 1.2em;">Nenhum campeão encontrado para a classe selecionada.</p>`;
        } else {
            filteredChampions.forEach(champion => {
                const imageUrl = CHAMPION_SQUARE_IMAGE_URL + champion.image.full;
                const translatedTags = translateTags(champion.tags);

                championsHtml += `
                    <div class="champion-card" data-id="${champion.id}" style="background-color: #2e354a; padding: 10px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5); transition: transform 0.2s; cursor: pointer;">
                        <img src="${imageUrl}" alt="${champion.name}" style="width: 100px; height: 100px; border-radius: 50%; border: 3px solid var(--cor-destaque);">
                        <h4 style="color: var(--cor-destaque); margin-top: 10px; margin-bottom: 5px;">${champion.name}</h4>
                        <p style="font-size: 0.9em; color: #a9b7d6;">${translatedTags}</p>
                        <p style="font-size: 0.8em; color: #7f8c8d; margin-top: 5px;">${champion.title}</p>
                    </div>
                `;
            });
            championsHtml += '</div>';
        }

        const existingGrid = championListContainer.querySelector('#champion-grid');
        if (existingGrid) existingGrid.remove();

        const currentTitle = championListContainer.querySelector('h2');
        const filterName = filterClass === 'all' ? 'Todos os Campeões' : TAGS_TRANSLATION[filterClass] || filterClass;

        if (currentTitle) {
            currentTitle.textContent = `Lista de Campeões: ${filterName} (Total: ${filteredChampions.length}, Versão ${version})`;
        } else {
            championListContainer.insertAdjacentHTML('afterbegin', `<h2>Lista de Campeões: ${filterName} (Total: ${filteredChampions.length}, Versão ${version})</h2>`);
        }

        championListContainer.insertAdjacentHTML('beforeend', championsHtml);
        championListContainer.style.background = 'var(--cor-card-fundo)';
        championListContainer.style.padding = '30px';
        championListContainer.style.borderRadius = '8px';

        document.querySelectorAll('.champion-card').forEach(card => {
            card.addEventListener('click', (event) => {
                const championId = event.currentTarget.getAttribute('data-id');
                loadChampionDetail(championId, version);
            });
        });
    }

    async function loadChampionDetail(championId, version) {
        if (championDataCache[championId]) {
            renderChampionDetail(championDataCache[championId], version);
            return;
        }

        const CHAMPION_DETAIL_URL = `${BASE_DDRAGON_URL}${version}/data/pt_BR/champion/${championId}.json`;

        let detailSection = document.getElementById('champion-detail-section');
        if (!detailSection) {
            detailSection = document.createElement('section');
            detailSection.id = 'champion-detail-section';
            detailSection.className = 'content-section';
            detailSection.style.marginTop = '30px';
            detailSection.style.background = 'var(--cor-card-fundo)';
            detailSection.style.padding = '30px';
            detailSection.style.borderRadius = '8px';
            detailSection.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.3)';
            mainElement.appendChild(detailSection);
        }

        detailSection.innerHTML = `<h2>Carregando Detalhes de ${championId}...</h2>`;
        hideAllSections();
        detailSection.style.display = 'block';

        try {
            const response = await fetch(CHAMPION_DETAIL_URL);
            const data = await response.json();
            const champion = Object.values(data.data)[0];

            championDataCache[championId] = champion;
            renderChampionDetail(champion, version);

        } catch (error) {
            console.error(`Erro ao buscar detalhes do campeão ${championId}:`, error);
            detailSection.innerHTML = `<h2>Erro ao Carregar Detalhes</h2><p>Não foi possível carregar as informações detalhadas de ${championId}.</p>`;
        }
    }

    function renderChampionDetail(champion, version) {
        const CHAMPION_SPLASH_IMAGE_URL = `${BASE_DDRAGON_URL}img/champion/splash/${champion.id}_0.jpg`;
        const translatedTags = translateTags(champion.tags);
        const renderStars = (stat) => '⭐'.repeat(stat);

        const backButtonHtml = `
            <button id="back-to-list" class="nav-button" style="margin-bottom: 20px; background-color: var(--cor-secundaria); color: var(--cor-texto); border-color: var(--cor-secundaria);">
                ← Voltar para a Lista de Campeões
            </button>
        `;

        const detailHtml = `
            ${backButtonHtml}
            <div style="background: url('${CHAMPION_SPLASH_IMAGE_URL}'); background-size: cover; background-position: center top; padding: 40px; border-radius: 6px; box-shadow: inset 0 0 0 2000px rgba(0, 0, 0, 0.5);">
                <h1 style="color: var(--cor-destaque); font-size: 3em;">${champion.name}</h1>
                <h3 style="color: #a9b7d6; font-style: italic;">"${champion.title}"</h3>
            </div>

            <div style="display: flex; gap: 30px; margin-top: 30px;">
                <div style="flex: 2;">
                    <h2>Lore / História</h2>
                    <p style="text-align: justify; margin-bottom: 20px;">${champion.lore}</p>
                    
                    <h3>Classes:</h3>
                    <p style="font-weight: bold; color: var(--cor-secundaria);">${translatedTags}</p>
                </div>
                
                <div style="flex: 1; background-color: #2e354a; padding: 20px; border-radius: 6px; border: 1px solid var(--cor-destaque);">
                    <h3>Estatísticas Principais</h3>
                    <p>Ataque: ${renderStars(champion.info.attack)}</p>
                    <p>Defesa: ${renderStars(champion.info.defense)}</p>
                    <p>Habilidade: ${renderStars(champion.info.magic)}</p>
                    <p>Dificuldade: ${renderStars(champion.info.difficulty)}</p>
                    
                    <h3 style="margin-top: 20px;">Dicas de Jogo</h3>
                    <ul>
                        ${champion.allytips.map(tip => `<li style="margin-bottom: 5px; list-style-type: '⚡ ';">${tip}</li>`).join('')}
                    </ul>
                </div>
            </div>
            ${backButtonHtml}
        `;

        const detailSection = document.getElementById('champion-detail-section');
        detailSection.innerHTML = detailHtml;

        document.querySelectorAll('#back-to-list').forEach(button => {
            button.addEventListener('click', () => showSection('campeoes-section'));
        });
    }

    const campeoesLink = document.getElementById('campeoes-link-img');
    if (campeoesLink) {
        campeoesLink.addEventListener('click', (event) => {
            event.preventDefault();
            const campeoesButton = document.querySelector('.nav-button[data-target="campeoes-section"]');
            if (campeoesButton) {
                campeoesButton.click();
            }
        });
    }

    const itensLink = document.getElementById('itens-link-img');
    if (itensLink) {
        itensLink.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = event.currentTarget.getAttribute('data-target');
            const itensButton = document.querySelector(`.nav-button[data-target="${targetId}"]`);

            if (itensButton) {
                itensButton.click();
            }
        });
    }

});