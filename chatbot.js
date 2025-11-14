// Sistema de gestión de conversaciones
class ConversationManager {
    constructor() {
        this.conversations = new Map();
        this.currentConversationId = null;
        this.loadConversations();
        
        if (this.conversations.size === 0) {
            this.createNewConversation();
        }
    }
    
    createNewConversation() {
        const id = 'conv_' + Date.now();
        const conversation = {
            id: id,
            title: 'Nueva Conversación',
            messages: [
                {
                    type: 'bot',
                    content: '¡Hola! Soy tu asistente de blockchain. Puedo ayudarte a entender cómo funcionan las cadenas de bloques, los hashes y cómo crear y conectar nodos. ¿En qué puedo ayudarte?',
                    timestamp: new Date().toISOString()
                }
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.conversations.set(id, conversation);
        this.currentConversationId = id;
        this.saveConversations();
        this.updateConversationTitle(id);
        
        return id;
    }
    
    deleteConversation(id) {
        if (this.conversations.size <= 1) {
            alert('No puedes eliminar la única conversación existente.');
            return false;
        }
        
        this.conversations.delete(id);
        
        if (id === this.currentConversationId) {
            const remainingIds = Array.from(this.conversations.keys());
            this.currentConversationId = remainingIds[0];
        }
        
        this.saveConversations();
        return true;
    }
    
    getCurrentConversation() {
        return this.conversations.get(this.currentConversationId);
    }
    
    addMessageToCurrent(message, isUser = false) {
        const conversation = this.getCurrentConversation();
        if (conversation) {
            conversation.messages.push({
                type: isUser ? 'user' : 'bot',
                content: message,
                timestamp: new Date().toISOString()
            });
            conversation.updatedAt = new Date().toISOString();
            this.updateConversationTitle(this.currentConversationId);
            this.saveConversations();
        }
    }
    
    switchConversation(id) {
        if (this.conversations.has(id)) {
            this.currentConversationId = id;
            return true;
        }
        return false;
    }
    
    updateConversationTitle(id) {
        const conversation = this.conversations.get(id);
        if (conversation && conversation.messages.length > 1) {
            const userMessage = conversation.messages.find(msg => msg.type === 'user');
            if (userMessage) {
                let title = userMessage.content.substring(0, 30);
                if (userMessage.content.length > 30) {
                    title += '...';
                }
                conversation.title = title;
            }
        }
    }
    
    getAllConversations() {
        return Array.from(this.conversations.values()).sort((a, b) => 
            new Date(b.updatedAt) - new Date(a.updatedAt)
        );
    }
    
    saveConversations() {
        const data = {
            conversations: Array.from(this.conversations.entries()),
            currentConversationId: this.currentConversationId
        };
        localStorage.setItem('blockchainConversations', JSON.stringify(data));
    }
    
    loadConversations() {
        const saved = localStorage.getItem('blockchainConversations');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.conversations = new Map(data.conversations);
                this.currentConversationId = data.currentConversationId || Array.from(this.conversations.keys())[0];
            } catch (e) {
                console.error('Error loading conversations:', e);
                this.conversations = new Map();
            }
        }
    }
}

// Inicializar el gestor de conversaciones
const conversationManager = new ConversationManager();

// Sistema de respuestas del bot sin diagramas
const botResponses = {
    "hola": {
        response: `¡Hola! Soy tu asistente especializado en blockchain. 

Puedo explicarte:
- Conceptos básicos de blockchain
- Seguridad y criptografía  
- Minería y consenso
- Casos de uso prácticos
- Y mucho más...

¿Por dónde quieres empezar?`,
        suggestions: ["¿Qué es blockchain?", "¿Por qué es seguro?", "¿Cómo funciona?"]
    },

    "qué es blockchain": {
        response: `¿Qué es Blockchain?

Imagina un libro de contabilidad digital donde:
- Cada página es un "bloque"
- Las páginas están encadenadas
- Todos tienen una copia idéntica
- Nadie puede modificar páginas pasadas

Estructura básica:
Bloque 1 → Bloque 2 → Bloque 3
Cada bloque contiene:
- Datos de transacciones
- Timestamp (marca de tiempo)
- Hash único del bloque anterior
- Su propio hash único

Ejemplo simple: 
Como un registro de gastos familiar compartido donde todos anotan y verifican. Si alguien intenta cambiar un gasto pasado, los demás lo notarían al comparar sus copias.`,
        suggestions: ["¿Cómo funciona?", "¿Por qué es seguro?", "¿Qué es un hash?"]
    },

    "por qué es seguro blockchain": {
        response: `¿Por qué Blockchain es Tan Seguro?

1. Descentralización
   - No hay un punto único de fallo
   - Miles de copias en todo el mundo

2. Criptografía Avanzada
   - Hash único para cada bloque
   - Firmas digitales

3. Inmutabilidad 
   - Bloques encadenados matemáticamente
   - Modificar uno afecta a toda la cadena

4. Consenso Distribuido
   - La red debe ponerse de acuerdo
   - Mecanismos como Proof of Work

Protección por encadenamiento:
Bloque N-1 → Hash: XYZ
Bloque N → Hash Previo: XYZ, Hash Actual: ABC  
Bloque N+1 → Hash Previo: ABC

En la práctica: Es más seguro que los sistemas bancarios tradicionales.`,
        suggestions: ["¿Qué es Proof of Work?", "¿Qué es un hash?", "¿Cómo funciona el consenso?"]
    },

    "cómo funciona blockchain": {
        response: `Cómo Funciona Blockchain - Paso a Paso

1. Transacción
   - Usuario inicia una operación
   - Ejemplo: "Ana envía 1 BTC a Carlos"

2. Verificación
   - La red valida la transacción
   - Se agrupa con otras transacciones

3. Formación de Bloque
   - Transacciones + Timestamp + Hash anterior

4. Minado/Validación
   - Resolución de problema matemático
   - Proof of Work o Proof of Stake

5. Consenso
   - La mayoría aprueba el bloque
   - Se añade a la cadena

6. Actualización
   - Todos los nodos actualizan su copia

Flujo completo:
Usuario → Transacción → Red → Validación → Bloque → Blockchain`,
        suggestions: ["¿Qué es Proof of Work?", "¿Qué es Proof of Stake?", "¿Qué es un nodo?"]
    },

    "qué es un hash": {
        response: `¿Qué es un Hash?

Un hash es una huella digital única de datos.

Características:
- Determinístico: Mismos datos = Mismo hash
- Irreversible: No se puede obtener los datos originales
- Rápido: Cálculo eficiente
- Único: Pequeño cambio = Hash completamente diferente

Ejemplos (hashes ficticios):
- "Hola" → 6f8d5a
- "Hola!" → 9k3l7m (¡cambió completamente!)
- "Blockchain" → 4n5m8p

En blockchain: Cada bloque tiene un hash único que depende de su contenido y del hash anterior.`,
        suggestions: ["¿Por qué es seguro?", "¿Cómo funciona blockchain?", "¿Qué es Proof of Work?"]
    },

    "qué es proof of work": {
        response: `Proof of Work (Prueba de Trabajo)

Concepto: Los mineros compiten resolviendo problemas matemáticos complejos.

Proceso:
1. Recolectar transacciones pendientes
2. Buscar un "nonce" que resuelva el problema
3. El primero en resolverlo gana
4. Recibe recompensa en criptomonedas
5. La red verifica la solución

Analogía: 
Como una carrera para resolver un cubo de Rubik. Los participantes gastan energía mental (electricidad) para resolverlo. El ganador obtiene un premio.

Ventaja: Muy seguro
Desventaja: Alto consumo energético`,
        suggestions: ["¿Qué es Proof of Stake?", "¿Qué es la minería?", "¿Cómo funciona blockchain?"]
    },

    "qué es proof of stake": {
        response: `Proof of Stake (Prueba de Participación)

Concepto: Los validadores "apuestan" sus criptomonedas como garantía.

Proceso:
1. Validadores bloquean fondos (staking)
2. La red elige al validador basándose en su participación
3. El validador seleccionado crea el bloque
4. Recibe recompensas por su trabajo
5. Si hace trampa, pierde su apuesta

Selección en Proof of Stake:
Validador A: 100 monedas → 10% probabilidad
Validador B: 500 monedas → 50% probabilidad
Validador C: 400 monedas → 40% probabilidad

Analogía:
Como una fianza para ser notario. Depositas dinero como garantía de honestidad. Si actúas correctamente, ganas recompensas; si haces trampa, pierdes tu fianza.

Ventaja: Eficiente energéticamente
Desventaja: Los ricos tienen más influencia`,
        suggestions: ["¿Qué es Proof of Work?", "¿Qué es la minería?", "¿Cómo funciona el consenso?"]
    },

    "qué es mining": {
        response: `¿Qué es la Minería en Blockchain?

La minería es el proceso de validar transacciones y agregar nuevos bloques a la blockchain.

Los mineros:
- Recolectan transacciones pendientes
- Resuelven problemas matemáticos complejos
- Agregan bloques verificados a la cadena
- Reciben recompensas por su trabajo

Ejemplo concreto:
1. Recolectas transacciones como "Juan → María: $10"
2. Resuelves un acertijo matemático (Proof of Work)
3. Ganas el derecho de añadir el bloque
4. Recibes recompensa en criptomonedas
5. Todos actualizan su copia de la blockchain`,
        suggestions: ["¿Qué es Proof of Work?", "¿Qué es Proof of Stake?", "¿Cómo funciona blockchain?"]
    },

    "para qué sirve blockchain": {
        response: `Aplicaciones de Blockchain

Más allá de las criptomonedas:

Finanzas
- Transferencias internacionales rápidas y baratas
- Pagos sin intermediarios bancarios

Cadena de Suministro
- Rastrear productos desde origen hasta tienda
- Combatir falsificaciones

Salud
- Historiales médicos seguros y accesibles
- Investigación médica con datos anónimos

Gobierno
- Votación electrónica segura
- Registros de propiedad inmutable

Arte Digital
- NFTs para artistas digitales
- Derechos de autor automáticos

Casos de éxito:
- Walmart: Trazabilidad de alimentos
- Estonia: Registros gubernamentales
- Medicalchain: Historias clínicas`,
        suggestions: ["¿Qué es un smart contract?", "¿Qué son los NFTs?", "¿Cómo funciona en salud?"]
    },

    "qué es un smart contract": {
        response: `¿Qué son los Smart Contracts?

Los smart contracts son contratos que se ejecutan automáticamente cuando se cumplen condiciones predefinidas.

Características:
- Términos escritos en código
- Se ejecuta solo automáticamente
- Es transparente e inmutable
- Puede manejar dinero automáticamente

Ejemplos prácticos:

1. Seguro de vuelo: 
   - Condición: Vuelo retrasado > 2 horas
   - Acción: Reembolso automático

2. Alquiler: 
   - Condición: Fecha 1° del mes
   - Acción: Transferir alquiler automáticamente

Ventaja: Elimina intermediarios y reduce costos`,
        suggestions: ["¿Para qué sirve blockchain?", "¿Cómo funciona?", "¿Qué es Ethereum?"]
    },

    "qué es un nodo": {
        response: `¿Qué es un Nodo en Blockchain?

Un nodo es cualquier computadora que participa en la red blockchain.

Cada nodo:
- Tiene una copia completa de la blockchain
- Verifica nuevas transacciones
- Participa en el consenso
- Está conectado a otros nodos

Tipos de nodos:
- Nodos completos: Toda la blockchain
- Nodos ligeros: Solo información esencial  
- Nodos mineros: Crean nuevos bloques

Ejemplo: Como tener una copia de Wikipedia completa en tu computadora y ayudar a verificar los cambios que otros proponen.`,
        suggestions: ["¿Cómo funciona blockchain?", "¿Qué es la minería?", "¿Por qué es descentralizado?"]
    }
};

// Preguntas sugeridas por defecto
const defaultSuggestions = [
    "¿Qué es blockchain?",
    "¿Por qué es seguro blockchain?",
    "¿Cómo funciona blockchain?",
    "¿Qué es un hash?",
    "¿Qué es Proof of Work?",
    "¿Para qué sirve blockchain?"
];

// Función para normalizar texto
function normalizeText(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s]/gi, '')
        .trim();
}

// Función para encontrar la mejor respuesta
function findBestResponse(userMessage) {
    const normalizedMessage = normalizeText(userMessage);
    
    if (botResponses[normalizedMessage]) {
        return botResponses[normalizedMessage];
    }
    
    const keywordMap = {
        "seguro": "por qué es seguro blockchain",
        "seguridad": "por qué es seguro blockchain", 
        "inmutable": "por qué es seguro blockchain",
        "confiable": "por qué es seguro blockchain",
        "blockchain": "qué es blockchain",
        "cadena bloques": "qué es blockchain", 
        "funciona": "cómo funciona blockchain",
        "como funciona": "cómo funciona blockchain",
        "proceso": "cómo funciona blockchain",
        "hash": "qué es un hash",
        "huella digital": "qué es un hash",
        "proof of work": "qué es proof of work",
        "pow": "qué es proof of work",
        "proof of stake": "qué es proof of stake", 
        "pos": "qué es proof of stake",
        "mineria": "qué es mining",
        "minería": "qué es mining",
        "minar": "qué es mining",
        "aplicaciones": "para qué sirve blockchain",
        "usos": "para qué sirve blockchain",
        "utilidad": "para qué sirve blockchain",
        "casos uso": "para qué sirve blockchain",
        "smart contract": "qué es un smart contract",
        "contrato inteligente": "qué es un smart contract",
        "nodo": "qué es un nodo",
        "red": "qué es un nodo"
    };
    
    for (const [keyword, responseKey] of Object.entries(keywordMap)) {
        if (normalizedMessage.includes(keyword)) {
            return botResponses[responseKey];
        }
    }
    
    // Respuesta por defecto
    return {
        response: `Interesante pregunta. ¿Podrías ser más específico? Puedo explicarte sobre: seguridad, funcionamiento, aplicaciones o conceptos técnicos de blockchain.`,
        suggestions: defaultSuggestions.slice(0, 4)
    };
}

// Función para crear elemento de preguntas sugeridas
function createSuggestedQuestions(suggestions) {
    if (!suggestions || suggestions.length === 0) return '';
    
    return `
        <div class="suggested-questions">
            <div class="suggested-title">¿Te interesa saber más sobre?</div>
            <div class="suggested-buttons">
                ${suggestions.map(question => 
                    `<button class="suggested-question" data-question="${question}">${question}</button>`
                ).join('')}
            </div>
        </div>
    `;
}

// Función para obtener respuesta del bot
function getBotResponse(userMessage) {
    const responseData = findBestResponse(userMessage);
    const suggestionsHTML = createSuggestedQuestions(responseData.suggestions);
    
    return {
        content: responseData.response + suggestionsHTML,
        suggestions: responseData.suggestions
    };
}

// Función para renderizar conversación actual
function renderCurrentConversation() {
    const chatMessages = document.getElementById('chat-messages');
    const conversation = conversationManager.getCurrentConversation();
    
    chatMessages.innerHTML = '';
    
    if (conversation) {
        conversation.messages.forEach(message => {
            const messageElement = document.createElement('div');
            messageElement.className = `message ${message.type === 'user' ? 'user-message' : 'bot-message'}`;
            
            if (message.type === 'bot') {
                messageElement.innerHTML = message.content;
                
                // Agregar event listeners a los botones de preguntas sugeridas
                setTimeout(() => {
                    messageElement.querySelectorAll('.suggested-question').forEach(button => {
                        button.addEventListener('click', function() {
                            const question = this.getAttribute('data-question');
                            document.getElementById('user-input').value = question;
                            handleSendMessage();
                        });
                    });
                }, 100);
            } else {
                messageElement.textContent = message.content;
            }
            
            chatMessages.appendChild(messageElement);
        });
    }
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Función para renderizar lista de conversaciones
function renderConversationsList() {
    const conversationsList = document.getElementById('conversations-list');
    const conversations = conversationManager.getAllConversations();
    
    conversationsList.innerHTML = '';
    
    conversations.forEach(conversation => {
        const conversationElement = document.createElement('div');
        conversationElement.className = `conversation-item ${conversation.id === conversationManager.currentConversationId ? 'active' : ''}`;
        
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        const preview = lastMessage.content.replace(/<[^>]*>/g, '').substring(0, 40) + '...';
        
        conversationElement.innerHTML = `
            <div class="conversation-info">
                <div class="conversation-title">${conversation.title}</div>
                <div class="conversation-preview">${preview}</div>
            </div>
            <div class="conversation-actions">
                <button class="delete-conversation" data-id="${conversation.id}" title="Eliminar conversación">🗑️</button>
            </div>
        `;
        
        conversationElement.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-conversation')) {
                conversationManager.switchConversation(conversation.id);
                renderCurrentConversation();
                renderConversationsList();
                hideConversationsPanel();
            }
        });
        
        const deleteBtn = conversationElement.querySelector('.delete-conversation');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('¿Estás seguro de que quieres eliminar esta conversación?')) {
                if (conversationManager.deleteConversation(conversation.id)) {
                    renderConversationsList();
                    renderCurrentConversation();
                }
            }
        });
        
        conversationsList.appendChild(conversationElement);
    });
}

// Función para manejar el envío de mensajes
function handleSendMessage() {
    const userInput = document.getElementById('user-input');
    const message = userInput.value.trim();
    
    if (message) {
        conversationManager.addMessageToCurrent(message, true);
        renderCurrentConversation();
        userInput.value = '';
        
        setTimeout(() => {
            const botResponse = getBotResponse(message);
            conversationManager.addMessageToCurrent(botResponse.content, false);
            renderCurrentConversation();
            renderConversationsList();
        }, 1000);
    }
}

// Funcionalidad del panel de conversaciones
function showConversationsPanel() {
    const panel = document.getElementById('conversations-panel');
    panel.classList.remove('hidden');
}

function hideConversationsPanel() {
    const panel = document.getElementById('conversations-panel');
    panel.classList.add('hidden');
}

function toggleConversationsPanel() {
    const panel = document.getElementById('conversations-panel');
    if (panel.classList.contains('hidden')) {
        showConversationsPanel();
    } else {
        hideConversationsPanel();
    }
}

// Funcionalidad del chatbot flotante
function initChatbot() {
    const chatbot = document.getElementById('chatbot-widget');
    const toggleBtn = document.getElementById('chatbot-toggle');
    const minimizeBtn = document.getElementById('minimize-chat');
    const closeBtn = document.getElementById('close-chat');
    const conversationsBtn = document.getElementById('conversations-btn');
    const newConversationBtn = document.getElementById('new-conversation');
    
    let isMinimized = false;
    
    renderCurrentConversation();
    renderConversationsList();
    
    toggleBtn.addEventListener('click', function() {
        if (chatbot.style.display === 'none') {
            chatbot.style.display = 'flex';
            toggleBtn.style.display = 'none';
        } else {
            chatbot.style.display = 'none';
            toggleBtn.style.display = 'flex';
        }
    });
    
    minimizeBtn.addEventListener('click', function() {
        isMinimized = !isMinimized;
        chatbot.classList.toggle('minimized', isMinimized);
        minimizeBtn.textContent = isMinimized ? '+' : '−';
        hideConversationsPanel();
    });
    
    closeBtn.addEventListener('click', function() {
        chatbot.style.display = 'none';
        toggleBtn.style.display = 'flex';
        hideConversationsPanel();
    });
    
    conversationsBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleConversationsPanel();
    });
    
    newConversationBtn.addEventListener('click', function() {
        conversationManager.createNewConversation();
        renderCurrentConversation();
        renderConversationsList();
        hideConversationsPanel();
    });
    
    document.addEventListener('click', function(e) {
        if (!e.target.closest('#conversations-panel') && !e.target.closest('#conversations-btn')) {
            hideConversationsPanel();
        }
    });
    
    document.querySelectorAll('.quick-question').forEach(button => {
        button.addEventListener('click', function() {
            const question = this.getAttribute('data-question');
            document.getElementById('user-input').value = question;
            handleSendMessage();
            hideConversationsPanel();
        });
    });
    
    document.getElementById('user-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });
    
    document.getElementById('send-btn').addEventListener('click', handleSendMessage);
}