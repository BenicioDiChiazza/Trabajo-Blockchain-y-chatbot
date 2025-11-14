// Clase para representar un bloque médico
class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.hash = this.calculateHash();
    }
    
    calculateHash() {
        const dataString = this.index + this.timestamp + JSON.stringify(this.data) + this.previousHash;
        let hash = 0;
        
        for (let i = 0; i < dataString.length; i++) {
            const char = dataString.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        
        return '0x' + Math.abs(hash).toString(16).substring(0, 16);
    }
}

// Clase para representar la blockchain médica
class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
    }
    
    createGenesisBlock() {
        return new Block(0, new Date().toISOString(), "Bloque Génesis - Sistema Médico Iniciado", "0");
    }
    
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }
    
    addBlock(data) {
        const previousBlock = this.getLatestBlock();
        const newBlock = new Block(
            this.chain.length,
            new Date().toISOString(),
            data,
            previousBlock.hash
        );
        this.chain.push(newBlock);
        return newBlock;
    }
    
    modifyBlock(index, newData) {
        if (index <= 0 || index >= this.chain.length) {
            return false;
        }
        
        this.chain[index].data = newData;
        this.chain[index].timestamp = new Date().toISOString();
        this.chain[index].hash = this.chain[index].calculateHash();
        
        for (let i = index + 1; i < this.chain.length; i++) {
            this.chain[i].previousHash = this.chain[i-1].hash;
            this.chain[i].hash = this.chain[i].calculateHash();
        }
        
        return true;
    }
    
    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];
            
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                return false;
            }
            
            if (currentBlock.previousHash !== previousBlock.hash) {
                return false;
            }
        }
        return true;
    }
}

// Inicializar la blockchain médica
let blockchain = new Blockchain();

// Sistema de turnos médicos
let medicalAppointments = [];
let pendingAppointmentsBatch = [];

// Cargar datos desde localStorage
function loadBlockchain() {
    const savedBlockchain = localStorage.getItem('medicalBlockchain');
    if (savedBlockchain) {
        const parsed = JSON.parse(savedBlockchain);
        blockchain.chain = parsed.chain.map(blockData => {
            const block = new Block(
                blockData.index,
                blockData.timestamp,
                blockData.data,
                blockData.previousHash
            );
            block.hash = blockData.hash;
            return block;
        });
    }
    
    const savedAppointments = localStorage.getItem('medicalAppointments');
    if (savedAppointments) {
        medicalAppointments = JSON.parse(savedAppointments);
    }

    const savedPendingBatch = localStorage.getItem('pendingAppointmentsBatch');
    if (savedPendingBatch) {
        pendingAppointmentsBatch = JSON.parse(savedPendingBatch);
    }
}

// Guardar datos en localStorage
function saveBlockchain() {
    localStorage.setItem('medicalBlockchain', JSON.stringify(blockchain));
    localStorage.setItem('medicalAppointments', JSON.stringify(medicalAppointments));
    localStorage.setItem('pendingAppointmentsBatch', JSON.stringify(pendingAppointmentsBatch));
}

// Mostrar la blockchain en la interfaz
function renderBlockchain() {
    const blockchainContainer = document.getElementById('blockchain');
    
    if (blockchain.chain.length === 1 && blockchain.chain[0].data.includes("Génesis")) {
        blockchainContainer.innerHTML = `
            <div class="empty-state">
                <h3>No hay registros médicos en la cadena</h3>
                <p>Los bloques se agregarán automáticamente cada 3 turnos solicitados</p>
            </div>
        `;
        return;
    }
    
    blockchainContainer.innerHTML = '';
    
    blockchain.chain.forEach((block, index) => {
        const blockElement = document.createElement('div');
        blockElement.className = 'block';
        
        blockElement.innerHTML = `
            <div class="block-header">
                <span class="block-index">Registro Médico #${block.index}</span>
                <span class="block-timestamp">${new Date(block.timestamp).toLocaleString()}</span>
            </div>
            <div class="block-data">
                <strong>Datos del registro:</strong> ${block.data}
            </div>
            <div class="block-hash">
                <strong>Hash:</strong> ${block.hash}
            </div>
            <div class="block-hash">
                <strong>Hash anterior:</strong> ${block.previousHash}
            </div>
        `;
        
        blockchainContainer.appendChild(blockElement);
        
        if (index < blockchain.chain.length - 1) {
            const connection = document.createElement('div');
            connection.className = 'block-connection';
            blockchainContainer.appendChild(connection);
        }
    });
}

// Mostrar turnos activos
function renderAppointments() {
    const appointmentsList = document.getElementById('appointmentsList');
    
    if (medicalAppointments.length === 0) {
        appointmentsList.innerHTML = `
            <div class="empty-appointments">
                <p>No hay turnos activos</p>
                <small>Solicite su primer turno médico</small>
            </div>
        `;
        return;
    }
    
    appointmentsList.innerHTML = medicalAppointments.map((appointment, index) => `
        <div class="appointment-item" style="
            background: white;
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 10px;
            border-left: 4px solid var(--medical-green);
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        ">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                <strong>${appointment.patientName}</strong>
                <span style="background: var(--medical-blue); color: white; padding: 4px 8px; border-radius: 15px; font-size: 0.8rem;">
                    ${appointment.specialty}
                </span>
            </div>
            <div style="color: #666; font-size: 0.9rem;">
                <div>${appointment.date} - ${appointment.time}</div>
                <div>${appointment.phone} - ${appointment.dni}</div>
            </div>
            <div style="margin-top: 10px; font-size: 0.8rem; color: var(--success-color);">
                Turno confirmado - Registrado en blockchain
            </div>
        </div>
    `).join('');
}

// Crear bloque con 3 turnos acumulados
function createBatchBlock() {
    if (pendingAppointmentsBatch.length === 3) {
        const batchSummary = pendingAppointmentsBatch.map(appt => 
            `${appt.patientName} - ${appt.specialty} - ${appt.date} ${appt.time}`
        ).join(' | ');
        
        const blockData = `Lote de 3 turnos médicos: ${batchSummary}`;
        blockchain.addBlock(blockData);
        
        // Limpiar el lote temporal
        pendingAppointmentsBatch = [];
        
        conversationManager.addMessageToCurrent(`Se ha creado automáticamente un nuevo bloque en la blockchain con 3 turnos médicos. ¡Así se registran los lotes de turnos de forma segura e inmutable!`, false);
        renderCurrentConversation();
    }
}

// Solicitar turno médico
function requestAppointment() {
    const name = document.getElementById('patientName').value.trim();
    const dni = document.getElementById('patientDNI').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const specialty = document.getElementById('specialty').value;
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    
    if (!name || !dni || !phone || !specialty || !date || !time) {
        alert('Por favor, complete todos los campos para solicitar el turno.');
        return;
    }
    
    const appointment = {
        id: 'appt_' + Date.now(),
        patientName: name,
        dni: dni,
        phone: phone,
        specialty: getSpecialtyName(specialty),
        date: formatDate(date),
        time: time,
        timestamp: new Date().toISOString(),
        status: 'confirmed'
    };
    
    medicalAppointments.push(appointment);
    pendingAppointmentsBatch.push(appointment);
    
    // Crear bloque cada 3 turnos
    createBatchBlock();
    
    saveBlockchain();
    renderAppointments();
    renderBlockchain();
    
    // Limpiar formulario
    document.getElementById('patientName').value = '';
    document.getElementById('patientDNI').value = '';
    document.getElementById('patientPhone').value = '';
    document.getElementById('specialty').value = '';
    document.getElementById('appointmentDate').value = '';
    document.getElementById('appointmentTime').value = '';
    
    // Mostrar confirmación
    const turnoNumero = medicalAppointments.length;
    let mensaje = `Turno confirmado para ${name}\n${formatDate(date)} a las ${time}\n${getSpecialtyName(specialty)}\n\nTurno número: ${turnoNumero}`;
    
    if (turnoNumero % 3 === 0) {
        mensaje += "\n\n¡Se ha creado un nuevo bloque en la blockchain con los últimos 3 turnos!";
    }
    
    alert(mensaje);
}

// Helper functions
function getSpecialtyName(code) {
    const specialties = {
        'clinica': 'Clínica Médica',
        'pediatria': 'Pediatría',
        'cardiologia': 'Cardiología',
        'traumatologia': 'Traumatología',
        'ginecologia': 'Ginecología',
        'dermatologia': 'Dermatología'
    };
    return specialties[code] || code;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}