// Dashboard functionality and workflow management
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize system data if not exists
    initializeSystemData();
    
    // DOM elements
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const navLinks = document.querySelectorAll('.nav-link');
    const stepContents = document.querySelectorAll('.step-content');
    const stepTitle = document.getElementById('stepTitle');
    const newOrderBtn = document.getElementById('newOrderBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalContent = document.getElementById('modalContent');
    
    let currentStep = 1;
    
    // Step titles configuration
    const stepTitles = {
        1: 'Step 1: Order Received from Party',
        2: 'Step 2: Work Type Identified (Supervision Only)',
        3: 'Step 3: Shutdown Project Confirmed',
        4: 'Step 4: Planning Phase',
        5: 'Step 5: Execution Supervision Starts',
        6: 'Step 6: Concrete Casting Begins',
        7: 'Step 7: Casting Complete',
        8: 'Step 8: Supervisor Logs & Report Submission'
    };
    
    // Initialize the dashboard
    loadStep(1);
    
    // Event listeners
    sidebarToggle.addEventListener('click', toggleSidebar);
    newOrderBtn.addEventListener('click', openNewOrderModal);
    logoutBtn.addEventListener('click', logout);
    modalOverlay.addEventListener('click', closeModalOnOverlay);
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const step = parseInt(this.dataset.step);
            loadStep(step);
        });
    });
    
    // Tab functionality for steps 2-7
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('tab-btn')) {
            const tabs = e.target.parentElement.querySelectorAll('.tab-btn');
            tabs.forEach(tab => tab.classList.remove('active'));
            e.target.classList.add('active');
            
            // Update table based on selected tab
            updateStepTable(currentStep, e.target.dataset.section);
        }
    });
    
    function initializeSystemData() {
        if (!localStorage.getItem('applicationSystemData')) {
            const initialData = {
                orders: [],
                orderCounter: 1000
            };
            
            // Add some dummy data to demonstrate the flow
            const dummyOrders = [
                {
                    orderNumber: 'ORD-1001',
                    partyName: 'ABC Construction Ltd.',
                    projectName: 'Metro Line Extension',
                    dateReceived: '2025-01-15',
                    currentStep: 1,
                    status: 'Received',
                    stepData: {}
                },
                {
                    orderNumber: 'ORD-1002',
                    partyName: 'XYZ Infrastructure',
                    projectName: 'Highway Bridge Project',
                    dateReceived: '2025-01-14',
                    currentStep: 3,
                    status: 'In Progress',
                    stepData: {
                        step2: { workType: 'Supervision Only', completedDate: '2025-01-14' }
                    }
                },
                {
                    orderNumber: 'ORD-1003',
                    partyName: 'City Development Corp',
                    projectName: 'Residential Complex A',
                    dateReceived: '2025-01-13',
                    currentStep: 5,
                    status: 'In Progress',
                    stepData: {
                        step2: { workType: 'Supervision Only', completedDate: '2025-01-13' },
                        step3: { shutdownConfirmed: true, completedDate: '2025-01-13' },
                        step4: { 
                            stage: 'Reline Kiln',
                            thickness: '150mm',
                            qtyPerRow: 25,
                            qtyPerMeter: 4,
                            boardSize: '200x150',
                            totalBlockQty: 500,
                            numberOfRows: 20,
                            numberOfBlocks: 25,
                            totalRowQty: 500,
                            completedDate: '2025-01-14'
                        }
                    }
                },
                {
                    orderNumber: 'ORD-1004',
                    partyName: 'Industrial Works Inc',
                    projectName: 'Factory Foundation',
                    dateReceived: '2025-01-12',
                    currentStep: 8,
                    status: 'Completed',
                    stepData: {
                        step2: { workType: 'Supervision Only', completedDate: '2025-01-12' },
                        step3: { shutdownConfirmed: true, completedDate: '2025-01-12' },
                        step4: { 
                            stage: 'Reline Kiln',
                            thickness: '200mm',
                            qtyPerRow: 30,
                            qtyPerMeter: 5,
                            boardSize: '250x200',
                            totalBlockQty: 750,
                            numberOfRows: 25,
                            numberOfBlocks: 30,
                            totalRowQty: 750,
                            completedDate: '2025-01-12'
                        },
                        step5: { qualityCheckPhase1: true, completedDate: '2025-01-13' },
                        step6: { qualityCheckPhase2: true, completedDate: '2025-01-13' },
                        step7: { castingComplete: true, completedDate: '2025-01-14' },
                        step8: { reportSubmitted: true, completedDate: '2025-01-15' }
                    }
                }
            ];
            
            initialData.orders = dummyOrders;
            initialData.orderCounter = 1005;
            
            localStorage.setItem('applicationSystemData', JSON.stringify(initialData));
        }
    }
    
    function loadStep(step) {
        currentStep = step;
        
        // Update active navigation
        navLinks.forEach(link => link.classList.remove('active'));
        document.querySelector(`[data-step="${step}"]`).classList.add('active');
        
        // Update step title
        stepTitle.textContent = stepTitles[step];
        
        // Show/hide new order button (only on step 1)
        newOrderBtn.style.display = step === 1 ? 'block' : 'none';
        
        // Show current step content
        stepContents.forEach(content => content.classList.remove('active'));
        document.getElementById(`step${step}`).classList.add('active');
        
        // Update table data
        updateStepTable(step);
    }
    
    function updateStepTable(step, section = 'pending') {
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const tableBody = document.getElementById(`step${step}Table`);
        
        if (!tableBody) return;
        
        let orders = [];
        
        if (step === 1) {
            // Step 1: Show all orders at step 1
            orders = data.orders.filter(order => order.currentStep === 1);
        } else if (step === 8) {
            // Step 8: Show all completed orders
            orders = data.orders.filter(order => order.currentStep === 8);
        } else {
            // Steps 2-7: Show based on section (pending/history)
            if (section === 'pending') {
                orders = data.orders.filter(order => order.currentStep === step);
            } else {
                orders = data.orders.filter(order => order.currentStep > step);
            }
        }
        
        tableBody.innerHTML = '';
        
        if (orders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <h3>No orders found</h3>
                        <p>No orders available for this section</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        orders.forEach(order => {
            const row = document.createElement('tr');
            
            if (step === 1) {
                row.innerHTML = `
                    <td>${order.orderNumber}</td>
                    <td>${order.partyName}</td>
                    <td>${order.projectName}</td>
                    <td>${order.dateReceived}</td>
                    <td><span class="status-badge status-${order.status.toLowerCase().replace(' ', '-')}">${order.status}</span></td>
                    <td><button class="action-btn" onclick="processOrder('${order.orderNumber}', ${step})">Process</button></td>
                `;
            } else if (step === 8) {
                row.innerHTML = `
                    <td>${order.orderNumber}</td>
                    <td>${order.partyName}</td>
                    <td>${order.projectName}</td>
                    <td>${order.stepData.step8?.completedDate || 'N/A'}</td>
                    <td><span class="status-badge status-completed">Completed</span></td>
                    <td><button class="action-btn" onclick="viewReport('${order.orderNumber}')">View Report</button></td>
                `;
            } else {
                const lastUpdated = order.stepData[`step${step}`]?.completedDate || order.dateReceived;
                row.innerHTML = `
                    <td>${order.orderNumber}</td>
                    <td>${order.partyName}</td>
                    <td>${order.projectName}</td>
                    <td><span class="status-badge status-${section === 'pending' ? 'pending' : 'completed'}">${section === 'pending' ? 'Pending' : 'Completed'}</span></td>
                    <td>${lastUpdated}</td>
                    <td>
                        ${section === 'pending' ? 
                            `<button class="action-btn" onclick="processOrder('${order.orderNumber}', ${step})">Process</button>` :
                            `<button class="secondary-btn" onclick="viewOrderDetails('${order.orderNumber}')">View Details</button>`
                        }
                    </td>
                `;
            }
            
            tableBody.appendChild(row);
        });
    }
    
    function toggleSidebar() {
        sidebar.classList.toggle('active');
    }
    
    function logout() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
    
    function openNewOrderModal() {
        const modalHTML = `
            <div class="modal-header">
                <h2 class="modal-title">New Order - Order Received from Party</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitNewOrder(event)">
                <div class="form-row">
                    <div class="form-group">
                        <label for="partyName">Party Name *</label>
                        <input type="text" id="partyName" name="partyName" required>
                    </div>
                    <div class="form-group">
                        <label for="projectName">Project Name *</label>
                        <input type="text" id="projectName" name="projectName" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="contactPerson">Contact Person</label>
                        <input type="text" id="contactPerson" name="contactPerson">
                    </div>
                    <div class="form-group">
                        <label for="contactNumber">Contact Number</label>
                        <input type="tel" id="contactNumber" name="contactNumber">
                    </div>
                </div>
                <div class="form-group">
                    <label for="projectDescription">Project Description</label>
                    <textarea id="projectDescription" name="projectDescription" rows="3"></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Submit Order</button>
                </div>
            </form>
        `;
        
        modalContent.innerHTML = modalHTML;
        modalOverlay.classList.add('active');
    }
    
    function closeModal() {
        modalOverlay.classList.remove('active');
    }
    
    function closeModalOnOverlay(e) {
        if (e.target === modalOverlay) {
            closeModal();
        }
    }
    
    // Global functions
    window.closeModal = closeModal;
    window.processOrder = processOrder;
    window.submitNewOrder = submitNewOrder;
    window.viewOrderDetails = viewOrderDetails;
    window.viewReport = viewReport;
    
    function submitNewOrder(e) {
        e.preventDefault();
        
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const formData = new FormData(e.target);
        
        const newOrder = {
            orderNumber: `ORD-${data.orderCounter}`,
            partyName: formData.get('partyName'),
            projectName: formData.get('projectName'),
            contactPerson: formData.get('contactPerson'),
            contactNumber: formData.get('contactNumber'),
            projectDescription: formData.get('projectDescription'),
            dateReceived: new Date().toISOString().split('T')[0],
            currentStep: 1,
            status: 'Received',
            stepData: {}
        };
        
        data.orders.push(newOrder);
        data.orderCounter++;
        
        localStorage.setItem('applicationSystemData', JSON.stringify(data));
        
        closeModal();
        updateStepTable(1);
        
        // Show success message
        showNotification('Order created successfully!', 'success');
    }
    
    function processOrder(orderNumber, step) {
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const order = data.orders.find(o => o.orderNumber === orderNumber);
        
        if (!order) return;
        
        let modalHTML = '';
        
        switch(step) {
            case 1:
                modalHTML = getStep1Modal(order);
                break;
            case 2:
                modalHTML = getStep2Modal(order);
                break;
            case 3:
                modalHTML = getStep3Modal(order);
                break;
            case 4:
                modalHTML = getStep4Modal(order);
                break;
            case 5:
                modalHTML = getStep5Modal(order);
                break;
            case 6:
                modalHTML = getStep6Modal(order);
                break;
            case 7:
                modalHTML = getStep7Modal(order);
                break;
        }
        
        modalContent.innerHTML = modalHTML;
        modalOverlay.classList.add('active');
    }
    
    function getStep1Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Process Order: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 1)">
                <div class="form-group">
                    <label>Order Number</label>
                    <input type="text" value="${order.orderNumber}" readonly>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Party Name</label>
                        <input type="text" value="${order.partyName}" readonly>
                    </div>
                    <div class="form-group">
                        <label>Project Name</label>
                        <input type="text" value="${order.projectName}" readonly>
                    </div>
                </div>
                <div class="form-group">
                    <label for="orderNotes">Order Processing Notes</label>
                    <textarea id="orderNotes" name="orderNotes" rows="3" placeholder="Add any processing notes..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Process to Next Step</button>
                </div>
            </form>
        `;
    }
    
    function getStep2Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Work Type Identification: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 2)">
                <div class="form-group">
                    <label for="workType">Work Type *</label>
                    <select id="workType" name="workType" required>
                        <option value="">Select Work Type</option>
                        <option value="Supervision Only" selected>Supervision Only</option>
                        <option value="Full Construction">Full Construction</option>
                        <option value="Consultation">Consultation</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="supervisorAssigned">Supervisor Assigned</label>
                    <input type="text" id="supervisorAssigned" name="supervisorAssigned" placeholder="Enter supervisor name">
                </div>
                <div class="form-group">
                    <label for="workTypeNotes">Notes</label>
                    <textarea id="workTypeNotes" name="workTypeNotes" rows="3" placeholder="Additional notes..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Confirm Work Type</button>
                </div>
            </form>
        `;
    }
    
    function getStep3Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Shutdown Project Confirmation: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 3)">
                <div class="form-group">
                    <label for="shutdownReason">Shutdown Reason</label>
                    <select id="shutdownReason" name="shutdownReason" required>
                        <option value="">Select Reason</option>
                        <option value="Planned Maintenance">Planned Maintenance</option>
                        <option value="Safety Inspection">Safety Inspection</option>
                        <option value="Equipment Upgrade">Equipment Upgrade</option>
                        <option value="Regulatory Compliance">Regulatory Compliance</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="shutdownDate">Shutdown Date</label>
                        <input type="date" id="shutdownDate" name="shutdownDate" required>
                    </div>
                    <div class="form-group">
                        <label for="estimatedDuration">Estimated Duration (days)</label>
                        <input type="number" id="estimatedDuration" name="estimatedDuration" min="1">
                    </div>
                </div>
                <div class="form-group">
                    <label for="shutdownNotes">Shutdown Notes</label>
                    <textarea id="shutdownNotes" name="shutdownNotes" rows="3" placeholder="Additional shutdown details..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Confirm Shutdown</button>
                </div>
            </form>
        `;
    }
    
    function getStep4Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Planning Phase: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 4)">
                <div class="form-row">
                    <div class="form-group">
                        <label for="stageDefined">Stage Defined *</label>
                        <input type="text" id="stageDefined" name="stageDefined" value="Reline Kiln" required>
                    </div>
                    <div class="form-group">
                        <label for="thickness">Define Thickness *</label>
                        <input type="text" id="thickness" name="thickness" placeholder="e.g., 150mm" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="qtyPerRow">Qty Per Row *</label>
                        <input type="number" id="qtyPerRow" name="qtyPerRow" min="1" required>
                    </div>
                    <div class="form-group">
                        <label for="qtyPerMeter">Qty Per Meter *</label>
                        <input type="number" id="qtyPerMeter" name="qtyPerMeter" min="1" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="boardSize">Set Board Size *</label>
                    <input type="text" id="boardSize" name="boardSize" placeholder="e.g., 200x150" required>
                </div>
                <div class="checklist-group">
                    <h3 class="checklist-title">Total Block Qty Computation</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="numberOfRows">Number of Rows *</label>
                            <input type="number" id="numberOfRows" name="numberOfRows" min="1" required>
                        </div>
                        <div class="form-group">
                            <label for="numberOfBlocks">Number of Blocks *</label>
                            <input type="number" id="numberOfBlocks" name="numberOfBlocks" min="1" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="totalRowQty">Total Row Qty *</label>
                        <input type="number" id="totalRowQty" name="totalRowQty" min="1" required>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Complete Planning</button>
                </div>
            </form>
        `;
    }
    
    function getStep5Modal(order) {
        const checklistItems = [
            'Old Clit Qty Verified',
            'Surface Condition Checked',
            'Welding Inspected',
            'Board Quality Checked',
            'Water Quality Checked',
            'pH Level + Temp Recorded',
            'Equipment Readiness Checked',
            'Material setting time (IST/FST) Verified MENTION BATCH NO.',
            'Flow Checked',
            'W/C Ratio Checked'
        ];
        
        return `
            <div class="modal-header">
                <h2 class="modal-title">Execution Supervision Starts: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 5)">
                <div class="checklist-group">
                    <h3 class="checklist-title">📝 Quality Checklist Phase 1: Before Casting</h3>
                    ${checklistItems.map((item, index) => `
                        <div class="checklist-item">
                            <input type="checkbox" id="check${index}" name="checklist[]" value="${item}">
                            <label for="check${index}">${item}</label>
                        </div>
                    `).join('')}
                </div>
                <div class="form-group">
                    <label for="batchNumber">Batch Number *</label>
                    <input type="text" id="batchNumber" name="batchNumber" placeholder="Enter batch number" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="phLevel">pH Level</label>
                        <input type="number" id="phLevel" name="phLevel" step="0.1" min="0" max="14">
                    </div>
                    <div class="form-group">
                        <label for="temperature">Temperature (°C)</label>
                        <input type="number" id="temperature" name="temperature" step="0.1">
                    </div>
                </div>
                <div class="form-group">
                    <label for="supervisionNotes">Supervision Notes</label>
                    <textarea id="supervisionNotes" name="supervisionNotes" rows="3"></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Complete Phase 1</button>
                </div>
            </form>
        `;
    }
    
    function getStep6Modal(order) {
        const checklistItems = [
            'IST/FST OF MATERIAL',
            'Flow and w/c check',
            'Mixing Time Tracked',
            'Metallic Sound Check (Compaction)',
            'Supervisor Final Approval'
        ];
        
        return `
            <div class="modal-header">
                <h2 class="modal-title">Concrete Casting Begins: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 6)">
                <div class="checklist-group">
                    <h3 class="checklist-title">📝 Quality Checklist Phase 2: During Casting</h3>
                    ${checklistItems.map((item, index) => `
                        <div class="checklist-item">
                            <input type="checkbox" id="casting_check${index}" name="castingChecklist[]" value="${item}">
                            <label for="casting_check${index}">${item}</label>
                        </div>
                    `).join('')}
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="mixingTime">Mixing Time (minutes)</label>
                        <input type="number" id="mixingTime" name="mixingTime" min="1">
                    </div>
                    <div class="form-group">
                        <label for="compactionLevel">Compaction Level</label>
                        <select id="compactionLevel" name="compactionLevel">
                            <option value="">Select Level</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="castingNotes">Casting Notes</label>
                    <textarea id="castingNotes" name="castingNotes" rows="3"></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Complete Casting Phase</button>
                </div>
            </form>
        `;
    }
    
    function getStep7Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Casting Complete: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 7)">
                <div class="form-row">
                    <div class="form-group">
                        <label for="castingCompletionDate">Casting Completion Date *</label>
                        <input type="date" id="castingCompletionDate" name="castingCompletionDate" required>
                    </div>
                    <div class="form-group">
                        <label for="totalVolumeCast">Total Volume Cast (m³)</label>
                        <input type="number" id="totalVolumeCast" name="totalVolumeCast" step="0.1" min="0">
                    </div>
                </div>
                <div class="form-group">
                    <label for="qualityAssessment">Quality Assessment</label>
                    <select id="qualityAssessment" name="qualityAssessment" required>
                        <option value="">Select Assessment</option>
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Satisfactory">Satisfactory</option>
                        <option value="Needs Improvement">Needs Improvement</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="completionNotes">Completion Notes</label>
                    <textarea id="completionNotes" name="completionNotes" rows="3"></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Mark as Complete</button>
                </div>
            </form>
        `;
    }
    
    function getStep2Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Work Type Identification: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 2)">
                <div class="form-group">
                    <label for="workType">Work Type *</label>
                    <select id="workType" name="workType" required>
                        <option value="">Select Work Type</option>
                        <option value="Supervision Only" selected>Supervision Only</option>
                        <option value="Full Construction">Full Construction</option>
                        <option value="Consultation">Consultation</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="supervisorAssigned">Supervisor Assigned</label>
                    <input type="text" id="supervisorAssigned" name="supervisorAssigned" placeholder="Enter supervisor name">
                </div>
                <div class="form-group">
                    <label for="workTypeNotes">Notes</label>
                    <textarea id="workTypeNotes" name="workTypeNotes" rows="3" placeholder="Additional notes..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Confirm Work Type</button>
                </div>
            </form>
        `;
    }
    
    function getStep3Modal(order) {
        return `
            <div class="modal-header">
                <h2 class="modal-title">Shutdown Project Confirmation: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <form class="modal-form" onsubmit="submitStepForm(event, '${order.orderNumber}', 3)">
                <div class="form-group">
                    <label for="shutdownReason">Shutdown Reason</label>
                    <select id="shutdownReason" name="shutdownReason" required>
                        <option value="">Select Reason</option>
                        <option value="Planned Maintenance">Planned Maintenance</option>
                        <option value="Safety Inspection">Safety Inspection</option>
                        <option value="Equipment Upgrade">Equipment Upgrade</option>
                        <option value="Regulatory Compliance">Regulatory Compliance</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="shutdownDate">Shutdown Date</label>
                        <input type="date" id="shutdownDate" name="shutdownDate" required>
                    </div>
                    <div class="form-group">
                        <label for="estimatedDuration">Estimated Duration (days)</label>
                        <input type="number" id="estimatedDuration" name="estimatedDuration" min="1">
                    </div>
                </div>
                <div class="form-group">
                    <label for="shutdownNotes">Shutdown Notes</label>
                    <textarea id="shutdownNotes" name="shutdownNotes" rows="3" placeholder="Additional shutdown details..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="secondary-btn" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="submit-btn">Confirm Shutdown</button>
                </div>
            </form>
        `;
    }
    
    function submitStepForm(e, orderNumber, step) {
        e.preventDefault();
        
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const order = data.orders.find(o => o.orderNumber === orderNumber);
        
        if (!order) return;
        
        const formData = new FormData(e.target);
        const stepData = {};
        
        // Process form data based on step
        for (let [key, value] of formData.entries()) {
            if (key.includes('[]')) {
                const cleanKey = key.replace('[]', '');
                if (!stepData[cleanKey]) stepData[cleanKey] = [];
                stepData[cleanKey].push(value);
            } else {
                stepData[key] = value;
            }
        }
        
        // Add completion date
        stepData.completedDate = new Date().toISOString().split('T')[0];
        
        // Store step data
        order.stepData[`step${step}`] = stepData;
        
        // Move to next step (except for step 8)
        if (step < 8) {
            order.currentStep = step + 1;
            order.status = 'In Progress';
        } else {
            order.status = 'Completed';
        }
        
        // Update last modified
        order.lastModified = new Date().toISOString();
        
        localStorage.setItem('applicationSystemData', JSON.stringify(data));
        
        closeModal();
        updateStepTable(currentStep);
        
        showNotification(`Step ${step} completed successfully!`, 'success');
    }
    
    function viewOrderDetails(orderNumber) {
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const order = data.orders.find(o => o.orderNumber === orderNumber);
        
        if (!order) return;
        
        const modalHTML = `
            <div class="modal-header">
                <h2 class="modal-title">Order Details: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="order-details">
                <div class="form-row">
                    <div class="form-group">
                        <label>Order Number</label>
                        <input type="text" value="${order.orderNumber}" readonly>
                    </div>
                    <div class="form-group">
                        <label>Current Status</label>
                        <input type="text" value="${order.status}" readonly>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Party Name</label>
                        <input type="text" value="${order.partyName}" readonly>
                    </div>
                    <div class="form-group">
                        <label>Project Name</label>
                        <input type="text" value="${order.projectName}" readonly>
                    </div>
                </div>
                <div class="form-group">
                    <label>Date Received</label>
                    <input type="text" value="${order.dateReceived}" readonly>
                </div>
                ${order.stepData.step4 ? `
                    <div class="checklist-group">
                        <h3 class="checklist-title">Planning Phase Data</h3>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Stage Defined</label>
                                <input type="text" value="${order.stepData.step4.stageDefined || 'N/A'}" readonly>
                            </div>
                            <div class="form-group">
                                <label>Thickness</label>
                                <input type="text" value="${order.stepData.step4.thickness || 'N/A'}" readonly>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Total Block Qty</label>
                                <input type="text" value="${order.stepData.step4.totalRowQty || 'N/A'}" readonly>
                            </div>
                            <div class="form-group">
                                <label>Board Size</label>
                                <input type="text" value="${order.stepData.step4.boardSize || 'N/A'}" readonly>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
            <div class="modal-actions">
                <button type="button" class="secondary-btn" onclick="closeModal()">Close</button>
            </div>
        `;
        
        modalContent.innerHTML = modalHTML;
        modalOverlay.classList.add('active');
    }
    
    function viewReport(orderNumber) {
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const order = data.orders.find(o => o.orderNumber === orderNumber);
        
        if (!order) return;
        
        const modalHTML = `
            <div class="modal-header">
                <h2 class="modal-title">Final Report: ${order.orderNumber}</h2>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="report-content">
                <div class="form-group">
                    <h3>Project Summary</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Order Number</label>
                            <input type="text" value="${order.orderNumber}" readonly>
                        </div>
                        <div class="form-group">
                            <label>Party Name</label>
                            <input type="text" value="${order.partyName}" readonly>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Project Name</label>
                        <input type="text" value="${order.projectName}" readonly>
                    </div>
                </div>
                
                ${Object.keys(order.stepData).map(stepKey => {
                    const stepNum = stepKey.replace('step', '');
                    const stepData = order.stepData[stepKey];
                    return `
                        <div class="checklist-group">
                            <h3 class="checklist-title">Step ${stepNum} Data</h3>
                            <pre style="background: #f8fafc; padding: 12px; border-radius: 6px; font-size: 12px; overflow-x: auto;">${JSON.stringify(stepData, null, 2)}</pre>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="modal-actions">
                <button type="button" class="primary-btn" onclick="downloadReport('${orderNumber}')">Download Report</button>
                <button type="button" class="secondary-btn" onclick="closeModal()">Close</button>
            </div>
        `;
        
        modalContent.innerHTML = modalHTML;
        modalOverlay.classList.add('active');
    }
    
    function downloadReport(orderNumber) {
        const data = JSON.parse(localStorage.getItem('applicationSystemData'));
        const order = data.orders.find(o => o.orderNumber === orderNumber);
        
        if (!order) return;
        
        const reportContent = `
Application System - Final Report
Order Number: ${order.orderNumber}
Party Name: ${order.partyName}
Project Name: ${order.projectName}
Date Received: ${order.dateReceived}
Status: ${order.status}

Complete Step Data:
${JSON.stringify(order.stepData, null, 2)}

Generated on: ${new Date().toLocaleString()}
        `.trim();
        
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Report_${orderNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Report downloaded successfully!', 'success');
    }
    
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#059669' : '#2563eb'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 3000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // Expose global functions
    window.submitStepForm = submitStepForm;
    window.downloadReport = downloadReport;
    
    // Load initial data
    updateStepTable(1);
});