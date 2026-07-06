// ==========================================
// TOAST NOTIFICATION SYSTEM
// ==========================================
function showToast(message) {
    const toast = document.getElementById('toastNotification');
    toast.innerText = message;
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// ==========================================
// DATA PERSISTENCE (LOCAL STORAGE)
// ==========================================
let userData = {
    name: "Guest User",
    role: "Networking Beginner",
    location: "Unknown Location",
    email: "",
    streak: 0,
    completedTopics: []
};

function loadUserData() {
    const saved = localStorage.getItem('cnVisualLabData');
    if (saved) {
        userData = JSON.parse(saved);
    }
    updateUIWithUserData();
}

function saveUserData() {
    localStorage.setItem('cnVisualLabData', JSON.stringify(userData));
    updateUIWithUserData();
}

function updateUIWithUserData() {
    // Update Name & Avatar
    const firstName = userData.name.split(' ')[0] || "Guest";
    document.getElementById('heroUserName').innerText = firstName;
    document.getElementById('uiUserName').innerText = userData.name;
    document.getElementById('uiAvatarInitial').innerText = firstName.charAt(0).toUpperCase();

    // Update Role Details
    document.getElementById('uiUserRole').innerText = userData.role;

    // Update Streak
    document.getElementById('uiStreakDays').innerText = `${userData.streak} Days`;
    const streakFill = document.getElementById('uiStreakFill');
    if (userData.streak > 0) {
        streakFill.style.width = '15%';
        document.getElementById('uiStreakSubtext').innerText = 'Great job today!';
    } else {
        streakFill.style.width = '0%';
        document.getElementById('uiStreakSubtext').innerText = 'Start learning today!';
    }

    // Restore Progress visually
    if (userData.completedTopics.length > 0) {
        userData.completedTopics.forEach(title => {
            applyProgressVisuals(title, false); 
        });
    } else {
        const banner = document.getElementById('currentModuleTitle');
        if(banner) {
            banner.innerText = 'Basics of Networking';
            document.getElementById('currentModuleProgress').style.width = '0%';
            document.getElementById('currentModulePercent').innerText = '0% Complete';
            document.querySelector('.btn-continue').setAttribute('onclick', `openLessonModal('Basics of Networking')`);
        }
    }
}

// ==========================================
// PROFILE EDITING
// ==========================================
function openProfileModal() {
    // Fill the inputs with current data so user doesn't have to retype
    document.getElementById('nameInput').value = userData.name === "Guest User" ? "" : userData.name;
    document.getElementById('roleInput').value = userData.role === "Networking Beginner" ? "" : userData.role;
    document.getElementById('locationInput').value = userData.location === "Unknown Location" ? "" : userData.location;
    document.getElementById('emailInput').value = userData.email;
    document.getElementById('profileModal').classList.add('active');
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.remove('active');
}

function saveProfileData() {
    const newName = document.getElementById('nameInput').value.trim();
    const newRole = document.getElementById('roleInput').value.trim();
    const newLoc = document.getElementById('locationInput').value.trim();
    const newEmail = document.getElementById('emailInput').value.trim();
    
    if (newName) userData.name = newName;
    if (newRole) userData.role = newRole;
    if (newLoc) userData.location = newLoc;
    if (newEmail) userData.email = newEmail;
    
    saveUserData();
    closeProfileModal();
    showToast("Profile details saved successfully!");
}

function resetProgressData() {
    if(confirm("Are you sure? This will wipe your completed topics, streak, and profile data.")) {
        // Reset everything to default guest mode
        userData = {
            name: "Guest User",
            role: "Networking Beginner",
            location: "Unknown Location",
            email: "",
            streak: 0,
            completedTopics: []
        };
        saveUserData();
        location.reload(); 
    }
}

// ==========================================
// ACTUAL LEARNING CONTENT DATABASE
// ==========================================
const lessonData = {
    "Basics of Networking": `
        <h4>What is a Computer Network?</h4>
        <p>A computer network is a set of computers sharing resources located on or provided by network nodes. Computers use common communication protocols over digital interconnections to communicate with each other.</p>
        <h4>Types of Networks</h4>
        <ul>
            <li><strong>LAN (Local Area Network):</strong> Covers a small geographic area, like a home, office, or group of buildings.</li>
            <li><strong>WAN (Wide Area Network):</strong> Covers a broad area.</li>
        </ul>
    `,
    "OSI Model": `
        <h4>The OSI Model Overview</h4>
        <p>The Open Systems Interconnection (OSI) model describes seven layers that computer systems use to communicate over a network.</p>
        <h4>The 7 Layers</h4>
        <ul>
            <li><strong>7. Application:</strong> Human-computer interaction layer.</li>
            <li><strong>6. Presentation:</strong> Data encryption and formatting.</li>
            <li><strong>5. Session:</strong> Maintains connections.</li>
            <li><strong>4. Transport:</strong> Transmits data using TCP/UDP.</li>
            <li><strong>3. Network:</strong> IP addressing and routing.</li>
            <li><strong>2. Data Link:</strong> MAC addressing and framing.</li>
            <li><strong>1. Physical:</strong> Raw bit stream over physical medium.</li>
        </ul>
    `,
    "Physical Layer": `<h4>Physical Layer</h4><p>Handles the actual physical connection between the devices. The physical layer contains information in the form of bits.</p>`,
    "Data Link Layer": `<h4>Data Link Layer</h4><p>Responsible for the node-to-node delivery of the message. Makes sure data transfer is error-free.</p>`,
    "TCP/IP Model": `<h4>TCP/IP Model</h4><p>A concise framework for computer networking protocols created by the Department of Defense. Contains 4 layers.</p>`,
    "Routing Protocols": `<h4>Routing Protocols</h4><p>Used by routers to communicate with each other and determine the best path to send data across a network (e.g. OSPF, BGP).</p>`,
    "default": `<h4>Module Content</h4><p>This is a detailed interactive lesson regarding this networking topic.</p>`
};

// ==========================================
// 1. DASHBOARD INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const topics = [
        { id: 1, title: "Basics of Networking", desc: "Introduction, Network Types, Protocols", progress: 0, color: "var(--accent-teal)" },
        { id: 2, title: "OSI Model", desc: "7 Layers, Functions, Encapsulation", progress: 0, color: "var(--accent-blue)" },
        { id: 3, title: "TCP/IP Model", desc: "Layers, Comparison with OSI", progress: 0, color: "var(--accent-purple)" },
        { id: 4, title: "IP Addressing", desc: "IPv4, IPv6, Address Classes", progress: 0, color: "var(--accent-blue)" },
        { id: 5, title: "Subnetting", desc: "Subnet Masking, CIDR", progress: 0, color: "var(--accent-teal)" },
        { id: 6, title: "Routing", desc: "Static, Dynamic Routing, RIP, OSPF", progress: 0, color: "var(--accent-purple)" }
    ];

    const topicsGrid = document.getElementById('topicsGrid');
    if (topicsGrid) {
        topicsGrid.innerHTML = ''; 
        topics.forEach(topic => {
            const card = document.createElement('div');
            card.className = 'topic-card';
            card.onclick = () => openLessonModal(topic.title);
            card.innerHTML = `
                <div class="card-header">
                    <div class="card-icon" style="color: ${topic.color}; border-color: ${topic.color}40; background-color: ${topic.color}15;"><span class="icon-placeholder">◈</span></div>
                    <div class="card-title-group"><span class="topic-id">${topic.id}.</span><h4>${topic.title}</h4></div>
                    <button class="btn-arrow">→</button>
                </div>
                <p class="topic-desc">${topic.desc}</p>
                <div class="progress-footer">
                    <span class="progress-text">${topic.progress}%</span>
                    <div class="progress-track"><div class="progress-fill" style="width: ${topic.progress}%; background-color: ${topic.color}; box-shadow: 0 0 10px ${topic.color}80;"></div></div>
                </div>
            `;
            topicsGrid.appendChild(card);
        });
    }

    const canvas = document.getElementById('networkCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        function resizeCanvas() { canvas.width = canvas.parentElement.offsetWidth; canvas.height = canvas.parentElement.offsetHeight; }
        window.addEventListener('resize', resizeCanvas); resizeCanvas();

        const nodes = Array.from({ length: 30 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5 }));
        function animateNetwork() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
            nodes.forEach(node => {
                node.x += node.vx; node.y += node.vy;
                if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
                if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
                ctx.beginPath(); ctx.arc(node.x, node.y, 2, 0, Math.PI * 2); ctx.fill();
            });
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)'; ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x; const dy = nodes[i].y - nodes[j].y;
                    if (Math.sqrt(dx * dx + dy * dy) < 100) { ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke(); }
                }
            }
            requestAnimationFrame(animateNetwork);
        }
        animateNetwork();
    }
    
    initTopology();
    initTopicSearch();
    loadUserData(); 
});

// ==========================================
// LESSON MODAL LOGIC (UPDATED WITH SAVING)
// ==========================================
function openLessonModal(title) {
    document.getElementById('lessonTitle').innerText = title;
    const content = lessonData[title] || lessonData['default'];
    document.getElementById('lessonContent').innerHTML = content;
    document.getElementById('lessonModal').classList.add('active');
}

function closeLessonModal() {
    document.getElementById('lessonModal').classList.remove('active');
}

function markLessonComplete() {
    const title = document.getElementById('lessonTitle').innerText;
    closeLessonModal();
    
    if (!userData.completedTopics.includes(title)) {
        userData.completedTopics.push(title);
        userData.streak = 1; 
        saveUserData(); 
        applyProgressVisuals(title, true); 
    } else {
        showToast("You've already completed this module!");
    }
}

function applyProgressVisuals(title, showToastMsg) {
    if (showToastMsg) showToast(`Progress Saved! You completed: ${title}`);
    
    const gridCards = document.querySelectorAll('#topicsGrid .topic-card');
    gridCards.forEach(card => {
        const cardTitle = card.querySelector('h4').innerText;
        if (cardTitle === title) {
            card.querySelector('.progress-text').innerText = '100%';
            const fillBar = card.querySelector('.progress-fill');
            fillBar.style.width = '100%';
            fillBar.style.backgroundColor = 'var(--accent-teal)'; 
        }
    });

    const overallPercent = Math.round((userData.completedTopics.length / 25) * 100);
    const ring = document.getElementById('uiProgressRing');
    const percentText = document.getElementById('uiProgressPercent');
    if(ring && percentText) {
        ring.style.background = `conic-gradient(var(--accent-blue) ${overallPercent}%, var(--border-color) 0)`;
        percentText.innerText = `${overallPercent}%`;
    }

    const theoryStatsRow = document.getElementById('uiTopicsCount');
    if(theoryStatsRow) theoryStatsRow.innerText = `${userData.completedTopics.length}/25`;

    const currentModuleBanner = document.getElementById('currentModuleTitle');
    let nextModuleTitle = 'OSI Model'; 
    if (currentModuleBanner) {
        if (userData.completedTopics.includes('Basics of Networking')) nextModuleTitle = 'OSI Model';
        if (userData.completedTopics.includes('OSI Model')) nextModuleTitle = 'TCP/IP Model';
        if (userData.completedTopics.includes('TCP/IP Model')) nextModuleTitle = 'Routing Protocols';
        if (userData.completedTopics.includes('Routing Protocols')) nextModuleTitle = 'Finished';
        
        if (nextModuleTitle !== 'Finished') {
            currentModuleBanner.innerText = nextModuleTitle;
            document.getElementById('currentModuleProgress').style.width = '0%';
            document.getElementById('currentModulePercent').innerText = '0% Complete';
            document.querySelector('.btn-continue').setAttribute('onclick', `openLessonModal('${nextModuleTitle}')`);
        } else {
             currentModuleBanner.innerText = 'Course Completed';
             document.querySelector('.btn-continue').style.display = 'none';
        }
    }

    const roadmapSteps = document.querySelectorAll('.rm-step');
    for (let i = 0; i < roadmapSteps.length; i++) {
        const step = roadmapSteps[i];
        if (step.dataset.topic === title) {
            step.classList.remove('active');
            step.classList.add('completed');
            const contentDiv = step.querySelector('.rm-content');
            
            const btn = contentDiv.querySelector('.rm-btn');
            if (btn) btn.remove();
            
            if (!contentDiv.querySelector('.rm-completed-text')) {
                contentDiv.insertAdjacentHTML('beforeend', '<span class="rm-completed-text" style="font-size: 0.8rem; color: var(--accent-teal); display: block; margin-top: 5px;">✔ Completed</span>');
            }

            if (i + 1 < roadmapSteps.length) {
                const nextStep = roadmapSteps[i + 1];
                if(!nextStep.classList.contains('completed')) {
                    nextStep.classList.add('active');
                    const nextTitle = nextStep.dataset.topic;
                    const nextContentDiv = nextStep.querySelector('.rm-content');
                    
                    if (!nextContentDiv.querySelector('.rm-btn')) {
                        nextContentDiv.insertAdjacentHTML('beforeend', `<button class="btn-primary rm-btn" style="margin-top: 10px; padding: 6px 12px; font-size: 0.8rem;" onclick="startModuleFromRoadmap('${nextTitle}')">Start Learning</button>`);
                    }
                }
            }
        }
    }
}

// ==========================================
// DETAILED PROGRESS ANALYTICS MODAL
// ==========================================
function openProgressModal() {
    const currentPercent = document.getElementById('uiProgressPercent').innerText;
    const currentStreak = document.getElementById('uiStreakDays').innerText;
    const theoryCompleted = document.getElementById('uiTopicsCount').innerText;
    
    document.getElementById('modalOverallPercent').innerText = currentPercent;
    document.getElementById('modalStreak').innerText = currentStreak;
    document.getElementById('modalTheoryCount').innerText = theoryCompleted;
    
    const completedNum = parseInt(theoryCompleted.split('/')[0]);
    const theoryFillWidth = (completedNum / 25) * 100;
    document.getElementById('modalTheoryFill').style.width = `${theoryFillWidth}%`;

    document.getElementById('progressModal').classList.add('active');
}
function closeProgressModal() { document.getElementById('progressModal').classList.remove('active'); }

// ==========================================
// COMING SOON MODAL
// ==========================================
function openComingSoonModal(title) { document.getElementById('comingSoonTitle').innerText = title; document.getElementById('comingSoonModal').classList.add('active'); }
function closeComingSoonModal() { document.getElementById('comingSoonModal').classList.remove('active'); }

// ==========================================
// SUBNET CALCULATOR MODAL
// ==========================================
function openSubnetModal() { document.getElementById('subnetModal').classList.add('active'); }
function closeSubnetModal() { document.getElementById('subnetModal').classList.remove('active'); document.getElementById('subnetResults').style.display = 'none'; }
function calculateSubnet() {
    const ipStr = document.getElementById('ipInput').value; const cidr = parseInt(document.getElementById('cidrInput').value);
    const ipParts = ipStr.split('.').map(Number);
    if (ipParts.length !== 4 || ipParts.some(p => p < 0 || p > 255) || isNaN(cidr) || cidr < 1 || cidr > 32) { showToast("Please enter a valid IP address and CIDR (1-32)."); return; }
    const ipInt = (ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3];
    const maskInt = ~((1 << (32 - cidr)) - 1); const networkInt = ipInt & maskInt; const broadcastInt = networkInt | ~maskInt;
    const intToIp = (int) => `${(int >>> 24) & 255}.${(int >>> 16) & 255}.${(int >>> 8) & 255}.${int & 255}`;
    let firstHost = "-", lastHost = "-", totalHosts = 0;
    if (cidr < 31) { firstHost = intToIp(networkInt + 1); lastHost = intToIp(broadcastInt - 1); totalHosts = Math.pow(2, 32 - cidr) - 2; } 
    else if (cidr === 31) { firstHost = intToIp(networkInt); lastHost = intToIp(broadcastInt); totalHosts = 2; } 
    else if (cidr === 32) { firstHost = intToIp(networkInt); lastHost = intToIp(networkInt); totalHosts = 1; }
    document.getElementById('resNetwork').innerText = intToIp(networkInt); document.getElementById('resMask').innerText = intToIp(maskInt);
    document.getElementById('resBroadcast').innerText = intToIp(broadcastInt); document.getElementById('resRange').innerText = `${firstHost} - ${lastHost}`;
    document.getElementById('resHosts').innerText = totalHosts.toLocaleString(); document.getElementById('subnetResults').style.display = 'grid';
}

// ==========================================
// TCP 3-WAY HANDSHAKE 
// ==========================================
function openPacketModal() { document.getElementById('packetModal').classList.add('active'); }
function closePacketModal() { document.getElementById('packetModal').classList.remove('active'); resetSimulation(); }
function resetSimulation() { const packet = document.getElementById('simPacket'); packet.style.opacity = '0'; packet.style.left = '0'; document.getElementById('simStatus').innerText = 'Ready to simulate...'; }
function startSimulation() {
    const packet = document.getElementById('simPacket'); const status = document.getElementById('simStatus');
    packet.style.transition = 'none'; packet.style.left = '0'; packet.style.opacity = '1'; void packet.offsetWidth; 
    packet.style.transition = 'left 1s ease-in-out, background 0.3s';
    packet.innerText = 'SYN'; packet.style.background = 'var(--accent-blue)'; status.innerText = 'Step 1: Client sends SYN (Synchronize) packet...';
    setTimeout(() => { packet.style.left = 'calc(100% - 45px)'; }, 100);
    setTimeout(() => { packet.innerText = 'SYN-ACK'; packet.style.background = 'var(--accent-purple)'; status.innerText = 'Step 2: Server responds with SYN-ACK...'; packet.style.left = '0'; }, 1500);
    setTimeout(() => { packet.innerText = 'ACK'; packet.style.background = 'var(--accent-teal)'; status.innerText = 'Step 3: Client sends ACK (Acknowledge)...'; packet.style.left = 'calc(100% - 45px)'; }, 3000);
    setTimeout(() => { packet.style.opacity = '0'; status.innerHTML = '<span style="color: var(--accent-teal); font-weight: bold;">Connection Established!</span>'; }, 4500);
}

// ==========================================
// DNS LOOKUP SIMULATOR
// ==========================================
function openDnsModal() { document.getElementById('dnsModal').classList.add('active'); }
function closeDnsModal() { document.getElementById('dnsModal').classList.remove('active'); resetDnsSimulation(); }
function resetDnsSimulation() {
    const p1 = document.getElementById('dnsPacket1'); const p2 = document.getElementById('dnsPacket2');
    p1.style.opacity = '0'; p1.style.left = '0'; p2.style.opacity = '0'; p2.style.left = '0'; document.getElementById('dnsStatus').innerText = 'Waiting for a domain to resolve...';
}
function startDnsSimulation() {
    const domain = document.getElementById('domainInput').value || "example.com";
    const p1 = document.getElementById('dnsPacket1'); const p2 = document.getElementById('dnsPacket2'); const status = document.getElementById('dnsStatus');
    const mockIp = `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
    p1.style.transition = 'none'; p2.style.transition = 'none'; p1.style.left = '0'; p2.style.left = '0'; p1.style.opacity = '0'; p2.style.opacity = '0';
    void p1.offsetWidth; void p2.offsetWidth; 
    p1.style.transition = 'left 1s ease-in-out, background 0.3s'; p2.style.transition = 'left 1s ease-in-out, background 0.3s';
    p1.style.opacity = '1'; p1.innerText = `Where is ${domain}?`; p1.style.background = 'var(--accent-blue)'; status.innerText = `Step 1: Browser asks ISP Resolver for ${domain}`; p1.style.left = 'calc(100% - 60px)';
    setTimeout(() => { p1.style.opacity = '0'; p2.style.opacity = '1'; p2.innerText = `Where is ${domain}?`; p2.style.background = 'var(--accent-teal)'; status.innerText = 'Step 2: Resolver queries Auth Servers.'; p2.style.left = 'calc(100% - 60px)'; }, 1500);
    setTimeout(() => { p2.innerText = mockIp; p2.style.background = 'var(--accent-purple)'; status.innerText = `Step 3: Auth Server returns IP ${mockIp}.`; p2.style.left = '0'; }, 3000);
    setTimeout(() => { p2.style.opacity = '0'; p1.style.opacity = '1'; p1.innerText = mockIp; p1.style.background = 'var(--accent-teal)'; status.innerText = `Step 4: Resolver returns IP ${mockIp} to Browser.`; p1.style.left = '0'; }, 4500);
    setTimeout(() => { p1.style.opacity = '0'; status.innerHTML = `<span style="color: var(--accent-teal); font-weight: bold;">Resolution Complete!</span> Connected to <span style="color: white;">${mockIp}</span>.`; }, 6000);
}

// ==========================================
// TOPOLOGY BUILDER
// ==========================================
let topoMode = 'pointer'; let topoNodes = []; let topoLinks = []; let selectedNodeForLink = null; let dragNode = null; let offsetX, offsetY;
let workspace, svgLayer, statusText;
function initTopology() {
    workspace = document.getElementById('topoWorkspace'); svgLayer = document.getElementById('topoLines'); statusText = document.getElementById('topoStatusText');
    if (workspace) {
        workspace.addEventListener('click', (e) => {
            if (e.target.closest('.topo-node')) return;
            if (['pc', 'switch', 'router'].includes(topoMode)) { addNode(e.offsetX, e.offsetY, topoMode); } 
            else if (topoMode === 'link' && selectedNodeForLink) { selectedNodeForLink.classList.remove('selected'); selectedNodeForLink = null; }
        });
    }
}
function openTopologyModal() { document.getElementById('topologyModal').classList.add('active'); }
function closeTopologyModal() { document.getElementById('topologyModal').classList.remove('active'); setTopoMode('pointer'); }
function setTopoMode(mode) {
    topoMode = mode; selectedNodeForLink = null;
    document.querySelectorAll('.btn-tool').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`tool-${mode}`); if(activeBtn) activeBtn.classList.add('active');
    document.querySelectorAll('.topo-node').forEach(n => n.classList.remove('selected'));
    const statusMap = { 'pointer': 'Drag nodes to move them around.', 'pc': 'Click workspace to place a PC.', 'switch': 'Click workspace to place a Switch.', 'router': 'Click workspace to place a Router.', 'link': 'Click two nodes to connect them.' };
    if (statusText) statusText.innerText = statusMap[mode];
    if (workspace) workspace.style.cursor = mode === 'pointer' ? 'default' : 'crosshair';
}
function addNode(x, y, type) {
    const id = 'node_' + Date.now(); const icons = { 'pc': '💻', 'switch': '🖧', 'router': '🧭' }; const labels = { 'pc': 'PC', 'switch': 'Switch', 'router': 'Router' };
    const nodeEl = document.createElement('div'); nodeEl.className = 'topo-node'; nodeEl.id = id; nodeEl.style.left = `${x}px`; nodeEl.style.top = `${y}px`;
    nodeEl.innerHTML = `<div class="topo-node-icon">${icons[type]}</div><div class="topo-node-label">${labels[type]}</div>`;
    nodeEl.addEventListener('mousedown', handleNodeMouseDown); nodeEl.addEventListener('click', (e) => handleNodeClick(e, nodeEl));
    workspace.appendChild(nodeEl); topoNodes.push({ id, type, x, y, el: nodeEl });
}
function handleNodeClick(e, nodeEl) {
    e.stopPropagation(); 
    if (topoMode === 'link') {
        if (!selectedNodeForLink) { selectedNodeForLink = nodeEl; nodeEl.classList.add('selected'); statusText.innerText = 'Now click on a second node to connect them.'; } 
        else {
            if (selectedNodeForLink.id !== nodeEl.id) { createLink(selectedNodeForLink.id, nodeEl.id); }
            selectedNodeForLink.classList.remove('selected'); selectedNodeForLink = null; statusText.innerText = 'Click on a node, then click on another node to connect them.';
        }
    }
}
function createLink(id1, id2) {
    const exists = topoLinks.some(l => (l.source === id1 && l.target === id2) || (l.source === id2 && l.target === id1));
    if (!exists) { topoLinks.push({ source: id1, target: id2 }); drawLinks(); }
}
function drawLinks() {
    svgLayer.innerHTML = ''; 
    topoLinks.forEach(link => {
        const n1 = topoNodes.find(n => n.id === link.source); const n2 = topoNodes.find(n => n.id === link.target);
        if (n1 && n2) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', n1.x); line.setAttribute('y1', n1.y); line.setAttribute('x2', n2.x); line.setAttribute('y2', n2.y);
            line.setAttribute('stroke', 'var(--accent-teal)'); line.setAttribute('stroke-width', '2'); svgLayer.appendChild(line);
        }
    });
}
function handleNodeMouseDown(e) {
    if (topoMode !== 'pointer') return;
    dragNode = topoNodes.find(n => n.id === e.currentTarget.id); if (!dragNode) return;
    const rect = dragNode.el.getBoundingClientRect(); offsetX = e.clientX - rect.left - (rect.width / 2); offsetY = e.clientY - rect.top - (rect.height / 2);
    dragNode.el.style.cursor = 'grabbing'; document.addEventListener('mousemove', handleMouseMove); document.addEventListener('mouseup', handleMouseUp);
}
function handleMouseMove(e) {
    if (!dragNode) return;
    const workspaceRect = workspace.getBoundingClientRect();
    let newX = e.clientX - workspaceRect.left - offsetX; let newY = e.clientY - workspaceRect.top - offsetY;
    newX = Math.max(30, Math.min(newX, workspaceRect.width - 30)); newY = Math.max(30, Math.min(newY, workspaceRect.height - 30));
    dragNode.x = newX; dragNode.y = newY; dragNode.el.style.left = `${newX}px`; dragNode.el.style.top = `${newY}px`; drawLinks(); 
}
function handleMouseUp() { if (dragNode) { dragNode.el.style.cursor = 'grab'; dragNode = null; } document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp); }
function clearTopology() { if (workspace) workspace.querySelectorAll('.topo-node').forEach(n => n.remove()); if (svgLayer) svgLayer.innerHTML = ''; topoNodes = []; topoLinks = []; selectedNodeForLink = null; setTopoMode('pointer'); }

// ==========================================
// VIVA QUESTIONS (FLASHCARDS)
// ==========================================
const vivaData = [
    { q: "What is the difference between TCP and UDP?", a: "TCP is connection-oriented, reliable, and slower. UDP is connectionless, unreliable, but much faster." },
    { q: "What is a Subnet Mask?", a: "A 32-bit number that masks an IP address, dividing it into a network address and a host address." },
    { q: "Explain the purpose of the ARP protocol.", a: "Address Resolution Protocol (ARP) maps a dynamic IP address (Network Layer) to a physical MAC address (Data Link Layer)." },
    { q: "What happens in the OSI Data Link Layer?", a: "It provides node-to-node data transfer, handles error detection/correction via framing, and controls MAC addressing." },
    { q: "What is the default port for HTTPS?", a: "HTTPS uses port 443 by default to provide secure, encrypted web traffic." }
];
let currentVivaIndex = 0;
function openVivaModal() { document.getElementById('vivaModal').classList.add('active'); loadVivaCard(0); }
function closeVivaModal() { document.getElementById('vivaModal').classList.remove('active'); document.getElementById('vivaCard').classList.remove('is-flipped'); }
function loadVivaCard(index) {
    currentVivaIndex = index; const data = vivaData[index];
    document.getElementById('vivaCard').classList.remove('is-flipped');
    setTimeout(() => { document.getElementById('qCurrent').innerText = index + 1; document.getElementById('vivaQ').innerText = data.q; document.getElementById('vivaA').innerText = data.a; }, 150);
}
function flipCard() { document.getElementById('vivaCard').classList.toggle('is-flipped'); }
function nextViva() { if (currentVivaIndex < vivaData.length - 1) { loadVivaCard(currentVivaIndex + 1); } else { loadVivaCard(0); } }
function prevViva() { if (currentVivaIndex > 0) { loadVivaCard(currentVivaIndex - 1); } else { loadVivaCard(vivaData.length - 1); } }

// ==========================================
// TROUBLESHOOTING LAB 
// ==========================================
function openTroubleshootModal() { document.getElementById('troubleshootModal').classList.add('active'); document.getElementById('tsInput').focus(); }
function closeTroubleshootModal() {
    document.getElementById('troubleshootModal').classList.remove('active');
    document.getElementById('tsOutput').innerHTML = "Connecting to PC-1 diagnostic terminal...<br>Type 'help' for available commands.<br>";
    document.getElementById('tsInput').value = ''; document.getElementById('tsDiagnosis').value = ''; document.getElementById('tsResultMsg').innerText = '';
}
function handleTerminal(event) {
    if (event.key === 'Enter') {
        const inputField = document.getElementById('tsInput'); const outputArea = document.getElementById('tsOutput'); const cmd = inputField.value.trim().toLowerCase();
        outputArea.innerHTML += `<div><span class="ts-prompt">root@pc-1:~#</span> ${cmd}</div>`;
        if (cmd === 'help') { outputArea.innerHTML += `<div style="color: var(--text-muted);">Available commands:<br>- ping [ip]<br>- ipconfig<br>- show interfaces<br>- clear</div>`; } 
        else if (cmd === 'clear') { outputArea.innerHTML = ''; } 
        else if (cmd === 'ipconfig') { outputArea.innerHTML += `Ethernet adapter Eth0:<br>&nbsp;&nbsp;IPv4 Address. . . . . . . . . : 192.168.1.10<br>&nbsp;&nbsp;Subnet Mask . . . . . . . . . : 255.255.255.0<br>&nbsp;&nbsp;Default Gateway . . . . . . . : 192.168.1.1<br>`; } 
        else if (cmd.startsWith('ping ')) {
            const target = cmd.split(' ')[1];
            if (target === '10.0.0.50') { outputArea.innerHTML += `<div class="error">Pinging 10.0.0.50 with 32 bytes of data:<br>Request timed out.<br>Request timed out.<br>Packets: Sent = 2, Received = 0, Lost = 2 (100% loss)</div>`; } 
            else if (target === '192.168.1.1') { outputArea.innerHTML += `Reply from 192.168.1.1: bytes=32 time=1ms TTL=64<br>`; } 
            else { outputArea.innerHTML += `<div class="error">Ping request could not find host ${target}.</div>`; }
        } 
        else if (cmd === 'show interfaces') { outputArea.innerHTML += `Querying Router Interfaces...<br>GigabitEthernet0/0 is UP, line protocol is UP (192.168.1.1)<br><span class="error">GigabitEthernet0/1 is administratively DOWN, line protocol is DOWN (10.0.0.1)</span><br>`; } 
        else if (cmd !== '') { outputArea.innerHTML += `<div class="error">Command not found: ${cmd}</div>`; }
        inputField.value = ''; const terminal = document.getElementById('tsTerminal'); terminal.scrollTop = terminal.scrollHeight;
    }
}
function solveTroubleshoot() {
    const answer = document.getElementById('tsDiagnosis').value; const msgElement = document.getElementById('tsResultMsg');
    if (answer === '') { msgElement.style.color = 'var(--text-muted)'; msgElement.innerText = 'Please select a diagnosis from the dropdown.'; } 
    else if (answer === 'interface_down') {
        msgElement.style.color = 'var(--accent-teal)'; msgElement.innerHTML = '✅ Correct! The interface connecting to the server was shut down. Fix applied!';
        const brokenLine = document.querySelector('.ts-broken');
        if(brokenLine) { brokenLine.classList.remove('ts-broken'); brokenLine.style.background = 'var(--accent-teal)'; document.querySelectorAll('.ts-node')[2].style.borderColor = 'var(--border-color)'; document.querySelectorAll('.ts-node')[2].style.boxShadow = 'none'; }
    } else { msgElement.style.color = '#F87171'; msgElement.innerText = '❌ Incorrect. Try running more commands in the terminal to find the true cause.'; }
}

// ==========================================
// PROTOCOL SIMULATOR
// ==========================================
function openProtocolModal() { document.getElementById('protocolModal').classList.add('active'); }
function closeProtocolModal() { document.getElementById('protocolModal').classList.remove('active'); }
function switchProto(tabId, event) {
    document.querySelectorAll('.proto-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.proto-view').forEach(v => v.classList.remove('active'));
    event.target.classList.add('active'); document.getElementById('proto-' + tabId).classList.add('active');
}

// ==========================================
// ROADMAP & ALL TOPICS MODALS
// ==========================================
function openRoadmapModal() { document.getElementById('roadmapModal').classList.add('active'); }
function closeRoadmapModal() { document.getElementById('roadmapModal').classList.remove('active'); }

function startModuleFromRoadmap(title) {
    closeRoadmapModal();
    if(!title) {
        title = document.querySelector('.rm-step.active').dataset.topic || 'Basics of Networking';
    }
    openLessonModal(title);
}

function openAllTopicsModal() { document.getElementById('allTopicsModal').classList.add('active'); }
function closeAllTopicsModal() { 
    document.getElementById('allTopicsModal').classList.remove('active'); 
    document.getElementById('topicSearchInput').value = ''; 
    filterTopics();
}

function selectTopic(cardElement) {
    const title = cardElement.querySelector('h4').innerText;
    closeAllTopicsModal();
    openLessonModal(title);
}

function initTopicSearch() {
    const searchInput = document.getElementById('topicSearchInput');
    if (searchInput) searchInput.addEventListener('input', filterTopics);
}
function filterTopics() {
    const searchInput = document.getElementById('topicSearchInput');
    if (!searchInput) return;
    const filter = searchInput.value.toLowerCase();
    const cards = document.querySelectorAll('#modalTopicsGrid .topic-card');
    cards.forEach(card => {
        const title = card.querySelector('h4').innerText.toLowerCase();
        const desc = card.querySelector('.topic-desc').innerText.toLowerCase();
        card.style.display = (title.includes(filter) || desc.includes(filter)) ? '' : 'none';
    });
}

// ==========================================
// VISUAL EXPLORER (CONCEPT MAP)
// ==========================================
function openVisualExplorerModal() { document.getElementById('visualExplorerModal').classList.add('active'); }
function closeVisualExplorerModal() { 
    document.getElementById('visualExplorerModal').classList.remove('active'); 
    clearVisualExplorer(); 
    document.getElementById('veInfoPanel').innerHTML = '<h4 style="color: var(--text-muted); text-align: center; margin-top: 10px;">Select a node above to view details.</h4>';
}

const conceptData = {
    'osi': { nodes: ['Application', 'Presentation', 'Session', 'Transport', 'Network', 'Data Link', 'Physical'] },
    'protocols': { nodes: ['HTTP', 'FTP', 'TCP', 'UDP', 'IP', 'ICMP'] },
    'hardware': { nodes: ['Router', 'Switch', 'Hub', 'Modem', 'NIC'] }
};

const subnodeDefinitions = {
    'Application': 'Layer 7: Interacts directly with software applications. Provides network services to the user.',
    'Presentation': 'Layer 6: Translates data from application format to network format. Handles encryption and compression.',
    'Session': 'Layer 5: Establishes, maintains, and terminates connections between applications.',
    'Transport': 'Layer 4: Responsible for end-to-end communication, error recovery, and flow control (TCP/UDP).',
    'Network': 'Layer 3: Determines the best logical path for data transfer. Handles IP addressing and routing.',
    'Data Link': 'Layer 2: Handles node-to-node frame delivery and MAC addressing. Error detection occurs here.',
    'Physical': 'Layer 1: Transmits raw bit stream over the physical medium (cables, radio frequencies).',
    'HTTP': 'Hypertext Transfer Protocol: The foundation of data communication for the World Wide Web.',
    'FTP': 'File Transfer Protocol: Used for the transfer of computer files between a client and server.',
    'TCP': 'Transmission Control Protocol: Reliable, connection-oriented packet delivery.',
    'UDP': 'User Datagram Protocol: Fast, connectionless packet delivery without guarantees.',
    'IP': 'Internet Protocol: Routes packets across networks using logical IP addresses.',
    'ICMP': 'Internet Control Message Protocol: Used for error reporting and diagnostics (like Ping).',
    'Router': 'A Layer 3 device that forwards data packets between computer networks.',
    'Switch': 'A Layer 2 device that filters and forwards packets between LAN segments based on MAC addresses.',
    'Hub': 'A basic Layer 1 device that broadcasts received data to all other connected ports.',
    'Modem': 'Modulator-demodulator: Converts digital signals to analog for transmission over telephone lines.',
    'NIC': 'Network Interface Card: A hardware component that connects a computer to a computer network.'
};

function clearVisualExplorer() {
    const container = document.getElementById('veContainer');
    const existingSubs = container.querySelectorAll('.ve-subnode');
    existingSubs.forEach(node => node.remove());
}

function expandConcept(conceptKey) {
    clearVisualExplorer();
    const container = document.getElementById('veContainer');
    const subConcepts = conceptData[conceptKey].nodes;
    
    let originX = 50, originY = 50;
    if (conceptKey === 'protocols') originX = 20;
    if (conceptKey === 'hardware') originX = 80;

    const radius = 100;
    const angleStep = (2 * Math.PI) / subConcepts.length;

    subConcepts.forEach((text, index) => {
        const node = document.createElement('div');
        node.className = 've-subnode';
        node.innerText = text;
        node.style.left = `${originX}%`; node.style.top = `${originY}%`;
        
        node.onclick = () => {
            const infoPanel = document.getElementById('veInfoPanel');
            const def = subnodeDefinitions[text] || 'Detailed information coming soon.';
            infoPanel.innerHTML = `<h4>${text}</h4><p>${def}</p>`;
        };

        container.appendChild(node);
        setTimeout(() => {
            const angle = index * angleStep;
            node.style.left = `calc(${originX}% + ${Math.cos(angle) * radius}px)`;
            node.style.top = `calc(${originY}% + ${Math.sin(angle) * radius}px)`;
            node.classList.add('visible');
        }, 50 * index);
    });
}