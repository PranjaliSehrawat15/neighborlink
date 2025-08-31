document.addEventListener('DOMContentLoaded', function() {
    // Sample data with default admin posts and proper categories
    const sampleData = {
        announcements: [
            {
                id: 1,
                title: "Welcome to Our Community!",
                content: "This is your community notice board. Check here for important updates and announcements.",
                category: "general",
                date: new Date().toISOString().split('T')[0],
                expiry: "",
                isAdmin: true
            },
            {
                id: 2,
                title: "Emergency Water Shutoff",
                content: "Emergency water shutoff today from 2-4 PM due to pipe repairs.",
                category: "urgent",
                date: new Date().toISOString().split('T')[0],
                expiry: "",
                isAdmin: true
            },
            {
                id: 3,
                title: "Elevator Maintenance",
                content: "Elevator maintenance will be performed next Tuesday from 9 AM to 12 PM.",
                category: "maintenance",
                date: new Date().toISOString().split('T')[0],
                expiry: "",
                isAdmin: true
            }
        ],
        events: [
            {
                id: 1,
                title: "Community Meetup",
                content: "Join us for our monthly community meetup this Friday at 6 PM in the common area.",
                category: "social",
                date: new Date().toISOString().split('T')[0],
                eventDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                expiry: "",
                isAdmin: true
            },
            {
                id: 2,
                title: "Annual General Meeting",
                content: "AGM will be held next month. Please check your emails for details.",
                category: "meeting",
                date: new Date().toISOString().split('T')[0],
                eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                expiry: "",
                isAdmin: true
            }
        ],
        marketplace: [
            {
                id: 1,
                title: "Furniture for Sale",
                content: "Selling a gently used sofa. Contact Sarah at apt 302 for details.",
                category: "sell",
                date: new Date().toISOString().split('T')[0],
                expiry: "",
                isAdmin: false
            },
            {
                id: 2,
                title: "Free Baby Clothes",
                content: "Gently used baby clothes (0-6 months). Available at apt 105.",
                category: "free",
                date: new Date().toISOString().split('T')[0],
                expiry: "",
                isAdmin: false
            }
        ],
        contacts: [
            {
                id: 1,
                name: "Community Manager",
                role: "Maintenance & Issues",
                phone: "555-1000",
                email: "manager@neighborlink.example",
                isAdmin: true
            },
            {
                id: 2,
                name: "Security Desk",
                role: "24/7 Security",
                phone: "555-2000",
                email: "",
                isAdmin: true
            }
        ]
    };

    // DOM Elements
    const navLinks = document.querySelectorAll('nav a');
    const sections = document.querySelectorAll('main section');
    const adminLoginBtn = document.getElementById('admin-login');
    const adminModal = document.getElementById('admin-modal');
    const closeModal = document.querySelector('.close');
    const adminLoginForm = document.getElementById('admin-login-form');
    const adminPanel = document.getElementById('admin-panel');
    const newPostForm = document.getElementById('new-post-form');
    const postSectionSelect = document.getElementById('post-section');
    const postCategoryGroup = document.getElementById('post-category-group');
    const eventDateGroup = document.getElementById('event-date-group');
    const adminPostsList = document.getElementById('admin-posts-list');

    // Initialize the app
    initApp();

    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            
            navLinks.forEach(navLink => navLink.classList.remove('active'));
            this.classList.add('active');
            
            sections.forEach(section => {
                section.classList.remove('active-section');
                if (section.id === sectionId) {
                    section.classList.add('active-section');
                }
            });
            
            loadSectionData(sectionId);
        });
    });

    // Admin login button
    adminLoginBtn.addEventListener('click', function() {
        adminModal.style.display = 'block';
    });

    // Close modal
    closeModal.addEventListener('click', function() {
        adminModal.style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === adminModal) {
            adminModal.style.display = 'none';
        }
    });

    // Admin login form
    adminLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('admin-username').value;
        const password = document.getElementById('admin-password').value;
        
        if (username === 'admin' && password === 'community123') {
            adminLoginForm.style.display = 'none';
            adminPanel.style.display = 'block';
            document.getElementById('admin-username').value = '';
            document.getElementById('admin-password').value = '';
            loadAdminPosts();
        } else {
            alert('Invalid credentials. Try admin/community123 for demo purposes.');
        }
    });

    // Post section change
    postSectionSelect.addEventListener('change', function() {
        updateCategoryOptions(this.value);
        
        if (this.value === 'events') {
            eventDateGroup.style.display = 'block';
        } else {
            eventDateGroup.style.display = 'none';
        }
    });

    // New post form
    newPostForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const section = postSectionSelect.value;
        const title = document.getElementById('post-title').value;
        const content = document.getElementById('post-content').value;
        const category = document.getElementById('post-category') ? document.getElementById('post-category').value : '';
        const eventDate = document.getElementById('event-date') ? document.getElementById('event-date').value : '';
        const expiry = document.getElementById('post-expiry').value;
        
        const newPost = {
            id: Date.now(),
            title,
            content,
            category,
            date: new Date().toISOString().split('T')[0],
            expiry,
            isAdmin: true
        };
        
        if (section === 'events') {
            newPost.eventDate = eventDate;
        }
        
        sampleData[section].unshift(newPost);
        this.reset();
        loadAdminPosts();
        loadSectionData(section);
        alert('Post created successfully!');
    });

    // Filter controls
    document.querySelectorAll('[id$="-filter"]').forEach(filter => {
        filter.addEventListener('change', function() {
            const sectionId = this.id.replace('-filter', '');
            loadSectionData(sectionId);
        });
    });

    // Functions
    function initApp() {
        loadSectionData('announcements');
    }

    function loadSectionData(sectionId) {
        const container = document.getElementById(`${sectionId}-container`);
        const filter = document.getElementById(`${sectionId}-filter`)?.value || 'all';
        
        container.innerHTML = '';
        
        const currentDate = new Date().toISOString().split('T')[0];
        
        let data = sampleData[sectionId]
            .filter(post => !post.expiry || post.expiry >= currentDate)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Fixed filter logic
        if (filter !== 'all') {
            if (sectionId === 'events') {
                if (filter === 'this-week') {
                    const today = new Date();
                    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                    data = data.filter(post => {
                        const eventDate = new Date(post.eventDate);
                        return eventDate >= today && eventDate <= nextWeek;
                    });
                } else if (filter === 'this-month') {
                    const today = new Date();
                    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
                    data = data.filter(post => {
                        const eventDate = new Date(post.eventDate);
                        return eventDate >= today && eventDate <= nextMonth;
                    });
                } else {
                    data = data.filter(post => post.category === filter);
                }
            } else {
                data = data.filter(post => post.category === filter);
            }
        }
        
        if (data.length === 0) {
            container.innerHTML = '<p class="no-posts">No posts to display.</p>';
            return;
        }
        
        if (sectionId === 'contacts') {
            data.forEach(contact => {
                const contactCard = document.createElement('div');
                contactCard.className = 'contact-card';
                contactCard.innerHTML = `
                    <div class="contact-icon">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="contact-info">
                        <h3>${contact.name}</h3>
                        ${contact.role ? `<p>${contact.role}</p>` : ''}
                        ${contact.phone ? `<p><i class="fas fa-phone"></i> ${contact.phone}</p>` : ''}
                        ${contact.email ? `<a href="mailto:${contact.email}"><i class="fas fa-envelope"></i> ${contact.email}</a>` : ''}
                    </div>
                `;
                container.appendChild(contactCard);
            });
        } else {
            data.forEach(post => {
                const postCard = document.createElement('div');
                postCard.className = `post-card ${post.category === 'urgent' ? 'urgent' : ''} ${post.isAdmin ? 'admin-post' : ''}`;
                
                let categoryBadge = '';
                if (post.category) {
                    const categoryText = {
                        urgent: 'Urgent',
                        maintenance: 'Maintenance',
                        general: 'General',
                        social: 'Social',
                        meeting: 'Meeting',
                        sell: 'For Sale',
                        buy: 'Wanted',
                        rent: 'For Rent',
                        free: 'Free'
                    }[post.category] || post.category;
                    
                    categoryBadge = `<span class="post-category">${categoryText}</span>`;
                }
                
                let adminBadge = '';
                if (post.isAdmin) {
                    adminBadge = '<span class="admin-post-badge">Official</span>';
                }
                
                let eventDateInfo = '';
                if (sectionId === 'events' && post.eventDate) {
                    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                    const formattedDate = new Date(post.eventDate).toLocaleDateString(undefined, options);
                    eventDateInfo = `<p class="post-date"><i class="fas fa-calendar-day"></i> ${formattedDate}</p>`;
                }
                
                postCard.innerHTML = `
                    <h3>${post.title} ${adminBadge}</h3>
                    <div class="post-meta">
                        ${categoryBadge}
                        <span>Posted: ${formatDate(post.date)}</span>
                    </div>
                    <div class="post-content">
                        ${post.content.replace(/\n/g, '<br>')}
                    </div>
                    ${eventDateInfo}
                `;
                container.appendChild(postCard);
            });
        }
    }

    function loadAdminPosts() {
        adminPostsList.innerHTML = '';
        
        let allPosts = [];
        Object.keys(sampleData).forEach(section => {
            sampleData[section].forEach(post => {
                allPosts.push({
                    ...post,
                    section
                });
            });
        });
        
        allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (allPosts.length === 0) {
            adminPostsList.innerHTML = '<p>No posts found.</p>';
            return;
        }
        
        allPosts.forEach(post => {
            const postItem = document.createElement('div');
            postItem.className = 'admin-post-item';
            
            const categoryText = {
                urgent: 'Urgent',
                maintenance: 'Maintenance',
                general: 'General',
                social: 'Social',
                meeting: 'Meeting',
                sell: 'For Sale',
                buy: 'Wanted',
                rent: 'For Rent',
                free: 'Free'
            }[post.category] || post.category || '';
            
            const adminBadge = post.isAdmin ? '<span class="admin-badge">Admin Post</span>' : '';
            
            postItem.innerHTML = `
                <div class="admin-post-header">
                    <h4>${post.title} ${adminBadge}</h4>
                    <span class="post-section">${post.section}</span>
                </div>
                <div class="admin-post-meta">
                    <span class="post-category">${categoryText}</span>
                    <span class="post-date">Posted: ${formatDate(post.date)}</span>
                    ${post.expiry ? `<span class="post-expiry">Expires: ${formatDate(post.expiry)}</span>` : ''}
                </div>
                <div class="admin-post-actions">
                    <button class="btn btn-small btn-edit" data-id="${post.id}" data-section="${post.section}">Edit</button>
                    <button class="btn btn-small btn-delete" data-id="${post.id}" data-section="${post.section}">Delete</button>
                </div>
            `;
            
            adminPostsList.appendChild(postItem);
        });
        
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const section = this.getAttribute('data-section');
                editPost(id, section);
            });
        });
        
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const section = this.getAttribute('data-section');
                if (confirm('Are you sure you want to delete this post?')) {
                    deletePost(id, section);
                }
            });
        });
    }

    function updateCategoryOptions(section) {
        let categories = [];
        let html = '';
        
        switch (section) {
            case 'announcements':
                categories = [
                    { value: 'urgent', label: 'Urgent' },
                    { value: 'maintenance', label: 'Maintenance' },
                    { value: 'general', label: 'General' }
                ];
                break;
            case 'events':
                categories = [
                    { value: 'social', label: 'Social' },
                    { value: 'meeting', label: 'Meeting' },
                    { value: 'workshop', label: 'Workshop' }
                ];
                break;
            case 'marketplace':
                categories = [
                    { value: 'sell', label: 'For Sale' },
                    { value: 'buy', label: 'Wanted' },
                    { value: 'rent', label: 'For Rent' },
                    { value: 'free', label: 'Free' }
                ];
                break;
            case 'contacts':
                postCategoryGroup.innerHTML = '';
                return;
        }
        
        html = `
            <label for="post-category">Category</label>
            <select id="post-category" required>
                <option value="">Select category</option>
                ${categories.map(cat => `<option value="${cat.value}">${cat.label}</option>`).join('')}
            </select>
        `;
        
        postCategoryGroup.innerHTML = html;
    }

    function editPost(id, section) {
        const post = sampleData[section].find(p => p.id === id);
        if (!post) return;
        
        postSectionSelect.value = section;
        updateCategoryOptions(section);
        document.getElementById('post-title').value = post.title;
        document.getElementById('post-content').value = post.content;
        
        if (post.category) {
            document.getElementById('post-category').value = post.category;
        }
        
        if (section === 'events' && post.eventDate) {
            eventDateGroup.style.display = 'block';
            document.getElementById('event-date').value = post.eventDate;
        } else {
            eventDateGroup.style.display = 'none';
        }
        
        if (post.expiry) {
            document.getElementById('post-expiry').value = post.expiry;
        }
        
        document.querySelector('.modal-content').scrollTop = 0;
    }

    function deletePost(id, section) {
        const index = sampleData[section].findIndex(p => p.id === id);
        if (index === -1) return;
        
        sampleData[section].splice(index, 1);
        loadAdminPosts();
        loadSectionData(section);
        alert('Post deleted successfully!');
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }
});