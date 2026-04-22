document.addEventListener('DOMContentLoaded', () => {
    // --- UI Interactions ---
    
    // Tabs functionality
    const tabs = document.querySelectorAll('.tab');
    const views = document.querySelectorAll('.sidebar-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all views
            views.forEach(v => v.classList.add('hidden'));
            // Show target view
            const targetId = tab.getAttribute('data-target') + 'View';
            document.getElementById(targetId).classList.remove('hidden');
        });
    });

    // Control Buttons
    const micBtn = document.getElementById('micBtn');
    const camBtn = document.getElementById('camBtn');
    const shareBtn = document.getElementById('shareBtn');
    const endBtn = document.getElementById('endBtn');
    
    let isMicOn = true;
    let isCamOn = true;
    let localStream = null;

    micBtn.addEventListener('click', () => {
        isMicOn = !isMicOn;
        micBtn.classList.toggle('active', isMicOn);
        micBtn.innerHTML = isMicOn ? '<i class="fas fa-microphone"></i>' : '<i class="fas fa-microphone-slash"></i>';
        
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) audioTrack.enabled = isMicOn;
        }
    });

    camBtn.addEventListener('click', () => {
        isCamOn = !isCamOn;
        camBtn.classList.toggle('active', isCamOn);
        camBtn.innerHTML = isCamOn ? '<i class="fas fa-video"></i>' : '<i class="fas fa-video-slash"></i>';
        
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            if (videoTrack) videoTrack.enabled = isCamOn;
        }
    });

    shareBtn.addEventListener('click', async () => {
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const mainVideo = document.getElementById('mainVideo');
            mainVideo.srcObject = screenStream;
            document.getElementById('mainUserName').textContent = 'Your Screen';
            
            screenStream.getVideoTracks()[0].onended = () => {
                // Revert to waiting state or remote video when screen sharing stops
                mainVideo.srcObject = null;
                document.getElementById('mainUserName').textContent = 'Waiting for connection...';
            };
        } catch (err) {
            console.error('Error sharing screen:', err);
        }
    });

    endBtn.addEventListener('click', () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        document.getElementById('localVideo').srcObject = null;
        document.getElementById('mainVideo').srcObject = null;
        document.getElementById('mainUserName').textContent = 'Call Ended';
        alert("Call ended. In a full implementation, this would close the WebRTC connection and redirect you.");
    });

    // --- WebRTC / Local Media Setup ---
    
    async function initLocalMedia() {
        try {
            localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            const localVideo = document.getElementById('localVideo');
            localVideo.srcObject = localStream;
            
            // For demonstration, we could put local stream in main view, but let's keep it waiting.
        } catch (error) {
            console.error('Error accessing media devices.', error);
            document.querySelector('.pip-badge').textContent = 'Camera not available';
        }
    }

    initLocalMedia();

    // --- Chat Functionality (Demo) ---
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatMessages = document.getElementById('chatMessages');

    function sendMessage() {
        const text = chatInput.value.trim();
        if (text) {
            const msgDiv = document.createElement('div');
            msgDiv.className = 'message';
            msgDiv.textContent = text;
            msgDiv.style.alignSelf = 'flex-end';
            msgDiv.style.background = 'var(--primary)';
            msgDiv.style.color = 'white';
            
            chatMessages.appendChild(msgDiv);
            chatInput.value = '';
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
});
