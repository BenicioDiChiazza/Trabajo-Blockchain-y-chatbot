// Inicializar la aplicación médica
document.addEventListener('DOMContentLoaded', function() {
    loadBlockchain();
    
    // Limpiar bloques excepto el génesis
    if (blockchain.chain.length > 1) {
        blockchain.chain = [blockchain.chain[0]];
        saveBlockchain();
    }
    
    renderBlockchain();
    renderAppointments();
    
    initChatbot();
    
    document.getElementById('modifyBlock').addEventListener('click', function() {
        const blockIndex = parseInt(document.getElementById('blockIndex').value);
        const newData = document.getElementById('newBlockData').value.trim();
        
        if (isNaN(blockIndex) || blockIndex < 1) {
            alert('Por favor, ingrese un índice de registro válido (mayor que 0).');
            return;
        }
        
        if (!newData) {
            alert('Por favor, ingrese nuevos datos para el registro médico.');
            return;
        }
        
        if (blockIndex >= blockchain.chain.length) {
            alert(`El registro médico #${blockIndex} no existe. La cadena tiene ${blockchain.chain.length} registros.`);
            return;
        }
        
        if (blockchain.modifyBlock(blockIndex, newData)) {
            saveBlockchain();
            renderBlockchain();
            document.getElementById('blockIndex').value = '';
            document.getElementById('newBlockData').value = '';
            
            conversationManager.addMessageToCurrent(`He modificado el registro médico #${blockIndex} con los nuevos datos: "${newData}". Observa: Todos los hashes siguientes se han recalculado automáticamente. ¡Así protege blockchain la integridad de los registros médicos!`, false);
            renderCurrentConversation();
        } else {
            alert('No se pudo modificar el registro. El bloque génesis no se puede modificar.');
        }
    });
    
    document.getElementById('requestAppointment').addEventListener('click', requestAppointment);
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').min = today;
    
    // Solo mantener el bloque génesis
    if (blockchain.chain.length > 1) {
        blockchain.chain = [blockchain.chain[0]];
        saveBlockchain();
        renderBlockchain();
    }
});