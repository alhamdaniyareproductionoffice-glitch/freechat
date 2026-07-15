let users = JSON.parse(localStorage.getItem('freechat_users_db')) || {};
let activeUser = JSON.parse(localStorage.getItem('freechat_active_session')) || null;

let posts = JSON.parse(localStorage.getItem('freechat_posts_db')) || [
    { id: 1, author: "سارة الأحمد", color: "bg-rose-600", avatarImg: null, content: "مرحباً بكم في freechat! عدّل خصوصية منشوراتك في أي وقت، وقم بالتحكم بتعليقاتك بحرية كاملة مع الإيموجيات التفاعلية الجديدة! 🔥🚀", mediaType: null, mediaData: null, likes: 3, likedBy: [], bookmarkedBy: [], comments: [], timestamp: Date.now() - 3600000, time: "منذ ساعة", privacy: "public" }
];

let privateMessages = JSON.parse(localStorage.getItem('freechat_private_msg')) || [];
let friendsData = JSON.parse(localStorage.getItem('freechat_friends_db')) || {};

let selectedColorClass = "bg-emerald-600";
let tempCustomAvatar = null;
let isSignUpMode = false;
let currentChatPartner = null;
let currentTab = "feed";

let attachedMedia = { type: null, data: null };
let profileAttachedMedia = { type: null, data: null };

const authModal = document.getElementById('authModal');
const mainApp = document.getElementById('mainApp');
const feedContainer = document.getElementById('feedContainer');
const chatBox = document.getElementById('chatBox');

function checkSession() {
    if (activeUser) {
        authModal.classList.add('hidden');
        mainApp.classList.remove('hidden');
        loadDashboard();
    } else {
        authModal.classList.remove('hidden');
        mainApp.classList.add('hidden');
        toggleAuthUI();
    }
}

document.getElementById('btnToggleAuthMode').addEventListener('click', () => {
    isSignUpMode = !isSignUpMode;
    toggleAuthUI();
});

function toggleAuthUI() {
    const subtitle = document.getElementById('authSubtitle');
    const btnPrimary = document.getElementById('btnPrimaryAuth');
    const btnToggle = document.getElementById('btnToggleAuthMode');
    const colorSection = document.getElementById('colorSelectionSection');

    if (isSignUpMode) {
        subtitle.innerText = "أنشئ حساباً جديداً بكلمة مرور لحماية بياناتك";
        btnPrimary.innerText = "إنشاء الحساب ودخول الموقع";
        btnToggle.innerText = "لديك حساب بالفعل? تسجيل الدخول";
        colorSection.classList.remove('hidden');
    } else {
        subtitle.innerText = "سجل دخولك لتتواصل مع أصدقائك";
        btnPrimary.innerText = "تسجيل الدخول";
        btnToggle.innerText = "ليس لديك حساب؟ إنشاء حساب جديد";
        colorSection.classList.add('hidden');
    }
}

window.selectColor = function(colorClass, btn) {
    selectedColorClass = colorClass;
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('ring-4', 'ring-offset-2'));
    btn.classList.add('ring-4', 'ring-offset-2');
}

window.handleCustomAvatarUpload = function() {
    const input = document.getElementById('customAvatarInput');
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            tempCustomAvatar = e.target.result;
            const preview = document.getElementById('editAvatarPreview');
            preview.innerHTML = `<img src="${tempCustomAvatar}" class="w-full h-full object-cover rounded-full">`;
        };
        reader.readAsDataURL(file);
    }
}

window.removeCustomAvatar = function() {
    tempCustomAvatar = null;
    const preview = document.getElementById('editAvatarPreview');
    const userColor = (users[activeUser.name] && users[activeUser.name].color) || activeUser.color;
    preview.className = `w-16 h-16 rounded-full flex items-center justify-center font-bold text-white text-xl overflow-hidden shadow-md ${userColor}`;
    preview.innerHTML = activeUser.name[0];
    document.getElementById('customAvatarInput').value = '';
}

document.getElementById('btnPrimaryAuth').addEventListener('click', () => {
    const usernameInput = document.getElementById('authUsername').value.trim();
    const passwordInput = document.getElementById('authPassword').value.trim();

    if (!usernameInput || !passwordInput) {
        alert("الرجاء ملء حقول الاسم وكلمة المرور!");
        return;
    }

    if (isSignUpMode) {
        if (users[usernameInput]) {
            alert("هذا الاسم مسجل مسبقاً!");
            return;
        }
        users[usernameInput] = { 
            password: passwordInput, 
            color: selectedColorClass,
            avatarImg: null,
            bio: "", age: "", job: "", status: "", gender: "", location: ""
        };
        localStorage.setItem('freechat_users_db', JSON.stringify(users));
        activeUser = { name: usernameInput, color: selectedColorClass, avatarImg: null };
    } else {
        const userRecord = users[usernameInput];
        if (!userRecord || userRecord.password !== passwordInput) {
            alert("اسم المستخدم أو كلمة المرور غير صحيحة!");
            return;
        }
        activeUser = { name: usernameInput, color: userRecord.color, avatarImg: userRecord.avatarImg || null };
    }

    localStorage.setItem('freechat_active_session', JSON.stringify(activeUser));
    document.getElementById('authUsername').value = "";
    document.getElementById('authPassword').value = "";
    checkSession();
});

function loadDashboard() {
    document.getElementById('userNameDisplay').innerText = activeUser.name;
    const userData = users[activeUser.name] || {};
    updateAvatarUIs(userData.avatarImg, userData.color || activeUser.color);
    document.getElementById('profileName').innerText = activeUser.name;
    updateProfileCardUI(userData);
    switchTab('feed');
}

function updateAvatarUIs(imgData, colorClass) {
    const ids = ['navAvatar', 'navAvatarMobile', 'publisherAvatar', 'profileAvatar', 'profilePublisherAvatar'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.className = el.className.replace(/bg-\w+-\d+/g, '') + ` ${colorClass}`;
            el.innerHTML = imgData ? `<img src="${imgData}" class="w-full h-full object-cover rounded-full">` : activeUser.name[0];
        }
    });
}

function updateProfileCardUI(userData) {
    document.getElementById('profileBioDisplay').innerText = userData.bio || "لا توجد سيرة ذاتية مكتوبة حالياً.";
    document.getElementById('profileAgeDisplay').innerText = userData.age ? `${userData.age} سنة` : "غير محدد";
    document.getElementById('profileJobDisplay').innerText = userData.job || "غير محدد";
    document.getElementById('profileStatusDisplay').innerText = userData.status || "غير محدد";
    document.getElementById('profileGenderDisplay').innerText = userData.gender || "غير محدد";
    document.getElementById('profileLocationDisplay').innerText = userData.location || "غير محدد";
}

window.toggleEditProfile = function(showEdit) {
    document.getElementById('profileViewCard').classList.toggle('hidden', showEdit);
    document.getElementById('profileEditForm').classList.toggle('hidden', !showEdit);
    if(showEdit) {
        const userData = users[activeUser.name] || {};
        document.getElementById('editBio').value = userData.bio || '';
        document.getElementById('editAge').value = userData.age || '';
        document.getElementById('editJob').value = userData.job || '';
        document.getElementById('editStatus').value = userData.status || '';
        document.getElementById('editGender').value = userData.gender || '';
        document.getElementById('editLocation').value = userData.location || '';
        tempCustomAvatar = userData.avatarImg || null;
    }
}

window.saveProfileChanges = function() {
    if (!users[activeUser.name]) users[activeUser.name] = {};
    const user = users[activeUser.name];
    user.bio = document.getElementById('editBio').value.trim();
    user.age = document.getElementById('editAge').value.trim();
    user.job = document.getElementById('editJob').value.trim();
    user.status = document.getElementById('editStatus').value;
    user.gender = document.getElementById('editGender').value;
    user.location = document.getElementById('editLocation').value.trim();
    user.avatarImg = tempCustomAvatar;

    activeUser.avatarImg = tempCustomAvatar;
    localStorage.setItem('freechat_active_session', JSON.stringify(activeUser));
    localStorage.setItem('freechat_users_db', JSON.stringify(users));
    
    updateAvatarUIs(tempCustomAvatar, user.color);
    updateProfileCardUI(user);
    toggleEditProfile(false);
    
    refreshUIs();
}

window.handleSearchEvent = function() {
    if (currentTab !== 'feed' && currentTab !== 'bookmarks' && currentTab !== 'profile') {
        switchTab('feed');
    } else {
        refreshUIs();
    }
}

window.switchTab = function(tabId) {
    currentTab = tabId;
    ['feed', 'friends', 'bookmarks', 'profile'].forEach(sec => {
        const el = document.getElementById(`section-${sec}`);
        const tabBtn = document.getElementById(`tab-${sec}`);
        if (sec === tabId) {
            el.classList.remove('hidden');
            tabBtn.className = "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-white text-emerald-600 shadow-sm whitespace-nowrap";
        } else {
            el.classList.add('hidden');
            tabBtn.className = "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-gray-600 hover:bg-white/50 transition-all whitespace-nowrap";
        }
    });

    if (tabId === 'feed') renderFeed();
    if (tabId === 'friends') renderFriendsList();
    if (tabId === 'bookmarks') renderBookmarks();
    if (tabId === 'profile') renderMyPrivatePosts();
}

window.previewFile = function(type) {
    const file = (type === 'image' ? document.getElementById('imageInput') : document.getElementById('videoInput')).files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            attachedMedia = { type, data: e.target.result };
            document.getElementById('attachmentPreviewContainer').classList.remove('hidden');
            const isImg = type === 'image';
            document.getElementById('imagePreview').src = isImg ? e.target.result : '';
            document.getElementById('imagePreview').classList.toggle('hidden', !isImg);
            document.getElementById('videoPreview').src = !isImg ? e.target.result : '';
            document.getElementById('videoPreview').classList.toggle('hidden', isImg);
        };
        reader.readAsDataURL(file);
    }
}

window.clearAttachment = function() {
    attachedMedia = { type: null, data: null };
    document.getElementById('attachmentPreviewContainer').classList.add('hidden');
    document.getElementById('imageInput').value = '';
    document.getElementById('videoInput').value = '';
}

window.previewProfileFile = function(type) {
    const file = (type === 'image' ? document.getElementById('profileImageInput') : document.getElementById('profileVideoInput')).files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            profileAttachedMedia = { type, data: e.target.result };
            document.getElementById('profileAttachmentPreviewContainer').classList.remove('hidden');
            const isImg = type === 'image';
            document.getElementById('profileImagePreview').src = isImg ? e.target.result : '';
            document.getElementById('profileImagePreview').classList.toggle('hidden', !isImg);
            document.getElementById('profileVideoPreview').src = !isImg ? e.target.result : '';
            document.getElementById('profileVideoPreview').classList.toggle('hidden', isImg);
        };
        reader.readAsDataURL(file);
    }
}

window.clearProfileAttachment = function() {
    profileAttachedMedia = { type: null, data: null };
    document.getElementById('profileAttachmentPreviewContainer').classList.add('hidden');
    document.getElementById('profileImageInput').value = '';
    document.getElementById('profileVideoInput').value = '';
}

function getFilteredPosts() {
    const searchText = document.getElementById('postSearchText').value.trim().toLowerCase();
    const searchDateLimit = document.getElementById('postSearchDate').value;

    const now = Date.now();
    let timeLimitMs = 0;
    if (searchDateLimit === 'week') timeLimitMs = 7 * 24 * 60 * 60 * 1000;
    else if (searchDateLimit === 'month') timeLimitMs = 30 * 24 * 60 * 60 * 1000;
    else if (searchDateLimit === 'year') timeLimitMs = 365 * 24 * 60 * 60 * 1000;

    return posts.filter(post => {
        if (searchText && !post.content.toLowerCase().includes(searchText)) {
            return false;
        }

        if (timeLimitMs > 0) {
            const postTime = post.timestamp || Date.now();
            if ((now - postTime) > timeLimitMs) return false;
        }

        return true;
    });
}

function renderFeed() {
    feedContainer.innerHTML = '';
    const myFriends = friendsData[activeUser.name] || [];
    const filtered = getFilteredPosts();

    const allowedFeed = filtered.filter(post => {
        if (post.privacy === 'public' || !post.privacy) return true;
        if (post.privacy === 'friends' && (myFriends.includes(post.author) || post.author === activeUser.name)) return true;
        return false;
    });

    if(allowedFeed.length === 0) {
        feedContainer.innerHTML = `<div class="bg-white p-8 rounded-2xl text-center text-gray-400 text-xs border border-gray-200">لم يتم العثور على منشورات تطابق كلمات البحث أو التاريخ المحدد.</div>`;
        return;
    }

    allowedFeed.forEach(post => renderPostCard(post, feedContainer));
}

function renderMyPrivatePosts() {
    const container = document.getElementById('myPrivatePostsContainer');
    container.innerHTML = '';
    const filtered = getFilteredPosts();
    const myPrivatePosts = filtered.filter(p => p.author === activeUser.name);

    if (myPrivatePosts.length === 0) {
        container.innerHTML = `<div class="bg-white p-6 rounded-2xl text-center text-gray-400 text-xs border border-dashed border-gray-200">لا توجد منشورات تطابق كلمات البحث الخاصة بك هنا.</div>`;
        return;
    }
    myPrivatePosts.forEach(post => renderPostCard(post, container));
}

function renderBookmarks() {
    const container = document.getElementById('bookmarksContainer');
    container.innerHTML = '';
    const filtered = getFilteredPosts();
    const bookmarkedPosts = filtered.filter(p => p.bookmarkedBy && p.bookmarkedBy.includes(activeUser.name));

    if (bookmarkedPosts.length === 0) {
        container.innerHTML = `<div class="bg-white p-6 rounded-2xl text-center text-gray-400 text-sm">لا توجد محفوظات تطابق شروط البحث.</div>`;
        return;
    }
    bookmarkedPosts.forEach(post => renderPostCard(post, container));
}

window.changePostPrivacy = function(postId, newPrivacy) {
    const post = posts.find(p => p.id === postId);
    if(post) {
        post.privacy = newPrivacy;
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        refreshUIs();
    }
}

function renderPostCard(post, container) {
    const hasLiked = post.likedBy && post.likedBy.includes(activeUser.name);
    const likeBtnClass = hasLiked ? 'text-emerald-600 font-bold' : 'text-gray-500';
    const hasBookmarked = post.bookmarkedBy && post.bookmarkedBy.includes(activeUser.name);
    const bookmarkBtnClass = hasBookmarked ? 'text-blue-600 font-bold' : 'text-gray-500';
    const isMyPost = post.author === activeUser.name;

    let mediaHTML = '';
    if (post.mediaType === 'image') {
        mediaHTML = `<div class="mt-3 rounded-xl overflow-hidden border border-gray-100 max-h-96 bg-gray-50 flex justify-center"><img src="${post.mediaData}" class="max-h-96 w-full object-cover"></div>`;
    } else if (post.mediaType === 'video') {
        mediaHTML = `<div class="mt-3 rounded-xl overflow-hidden border border-gray-100 max-h-96 bg-gray-50"><video src="${post.mediaData}" controls class="w-full max-h-96"></video></div>`;
    }

    const deleteButtonHTML = isMyPost ? `
        <button onclick="deletePost(${post.id})" class="text-xs text-red-500 hover:text-red-700 font-semibold px-2.5 py-1 rounded-lg hover:bg-red-50 transition">
            🗑️ حذف المنشور
        </button>
    ` : '';

    let privacyAreaHTML = '';
    if(isMyPost) {
        privacyAreaHTML = `
            <select onchange="changePostPrivacy(${post.id}, this.value)" class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold py-1 px-2 rounded-lg focus:outline-none border border-gray-200 cursor-pointer">
                <option value="public" ${post.privacy === 'public' ? 'selected' : ''}>🌍 عام</option>
                <option value="friends" ${post.privacy === 'friends' ? 'selected' : ''}>👥 للأصدقاء</option>
                <option value="private" ${post.privacy === 'private' ? 'selected' : ''}>🔒 ملفي الشخصي</option>
            </select>
        `;
    } else {
        let badge = '🌍 عام';
        if(post.privacy === 'friends') badge = '👥 للأصدقاء';
        if(post.privacy === 'private') badge = '🔒 خاص';
        privacyAreaHTML = `<span class="bg-gray-100 text-gray-600 text-[10px] font-extrabold px-2 py-1 rounded-lg">${badge}</span>`;
    }

    let postAvatarHTML = `<div class="w-10 h-10 ${post.color} rounded-full flex items-center justify-center font-bold text-white shadow-sm overflow-hidden">${post.author[0]}</div>`;
    const postAuthorData = users[post.author];
    if (postAuthorData && postAuthorData.avatarImg) {
        postAvatarHTML = `<div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm overflow-hidden bg-gray-200"><img src="${postAuthorData.avatarImg}" class="w-full h-full object-cover"></div>`;
    }

    if(!post.comments) post.comments = [];
    let commentsHTML = '';
    post.comments.forEach((comment, idx) => {
        let commAvatar = `<div class="w-7 h-7 ${comment.color} rounded-full flex items-center justify-center font-bold text-[10px] text-white overflow-hidden">${comment.author[0]}</div>`;
        if(comment.avatarImg) {
            commAvatar = `<div class="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white overflow-hidden bg-gray-200"><img src="${comment.avatarImg}" class="w-full h-full object-cover"></div>`;
        }

        const isMyComment = comment.author === activeUser.name;
        const commentActionsHTML = isMyComment ? `
            <div class="flex gap-2 text-[10px] mt-1.5 justify-end">
                <button onclick="editComment(${post.id}, ${idx})" class="text-emerald-600 font-bold hover:underline">✍️ تعديل</button>
                <button onclick="deleteComment(${post.id}, ${idx})" class="text-red-500 font-bold hover:underline">🗑️ حذف</button>
            </div>
        ` : '';

        commentsHTML += `
            <div class="flex items-start gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs">
                ${commAvatar}
                <div class="flex-grow">
                    <div class="flex justify-between items-center mb-0.5">
                        <span class="font-extrabold text-gray-800">${comment.author}</span>
                        <span class="text-[9px] text-gray-400">${comment.time}</span>
                    </div>
                    <p id="commentText-${post.id}-${idx}" class="text-gray-600 leading-relaxed whitespace-pre-line">${comment.text}</p>
                    ${commentActionsHTML}
                </div>
            </div>
        `;
    });

    const postHTML = `
        <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 transition" id="post-${post.id}">
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-3 space-x-reverse">
                    ${postAvatarHTML}
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <h4 class="font-bold text-sm text-gray-800">${post.author}</h4>
                            ${privacyAreaHTML}
                        </div>
                        <span class="text-xs text-gray-400">${post.time}</span>
                    </div>
                </div>
                ${deleteButtonHTML}
            </div>
            <p class="text-gray-700 text-sm leading-relaxed whitespace-pre-line">${post.content}</p>
            ${mediaHTML}
            <hr class="my-3 border-gray-100">
            <div class="flex justify-between items-center text-gray-500 text-xs">
                <button onclick="likePost(${post.id})" class="hover:text-emerald-600 font-semibold flex items-center gap-1 transition ${likeBtnClass}">
                    <span>👍</span> <span id="like-count-${post.id}">${post.likes}</span> إعجاب
                </button>
                <button onclick="toggleCommentsSection(${post.id})" class="hover:text-emerald-600 font-semibold flex items-center gap-1 transition text-gray-500">
                    <span>💬</span> <span>${post.comments.length}</span> تعليقات
                </button>
                <button onclick="toggleBookmark(${post.id})" class="hover:text-blue-600 font-semibold flex items-center gap-1 transition ${bookmarkBtnClass}">
                    <span>🔖</span> ${hasBookmarked ? 'محفوظ' : 'حفظ'}
                </button>
            </div>

            <div id="commentsSection-${post.id}" class="hidden mt-4 pt-4 border-t border-gray-100 space-y-3">
                <div id="commentsList-${post.id}" class="space-y-2 max-h-48 overflow-y-auto pr-1">
                    ${commentsHTML || '<p class="text-center text-[11px] text-gray-400 py-2">لا توجد تعليقات، كن أول من يعلق!</p>'}
                </div>
                <div class="flex flex-col gap-2 bg-gray-50 p-2 rounded-xl border border-gray-150 relative">
                    <div id="commentEmojiPicker-${post.id}" class="hidden absolute bottom-12 right-2 bg-white border border-gray-200 p-2.5 rounded-xl shadow-lg grid grid-cols-6 gap-1.5 z-50 emoji-pop">
                        <button onclick="insertCommentEmoji(${post.id}, '🔥')" class="hover:scale-125 transition">🔥</button>
                        <button onclick="insertCommentEmoji(${post.id}, '😂')" class="hover:scale-125 transition">😂</button>
                        <button onclick="insertCommentEmoji(${post.id}, '😍')" class="hover:scale-125 transition">😍</button>
                        <button onclick="insertCommentEmoji(${post.id}, '🎉')" class="hover:scale-125 transition">🎉</button>
                        <button onclick="insertCommentEmoji(${post.id}, '👏')" class="hover:scale-125 transition">👏</button>
                        <button onclick="insertCommentEmoji(${post.id}, '❤️')" class="hover:scale-125 transition">❤️</button>
                        <button onclick="insertCommentEmoji(${post.id}, '🚀')" class="hover:scale-125 transition">🚀</button>
                        <button onclick="insertCommentEmoji(${post.id}, '✨')" class="hover:scale-125 transition">✨</button>
                        <button onclick="insertCommentEmoji(${post.id}, '👍')" class="hover:scale-125 transition">👍</button>
                        <button onclick="insertCommentEmoji(${post.id}, '😎')" class="hover:scale-125 transition">😎</button>
                    </div>
                    
                    <div class="flex gap-2">
                        <button onclick="toggleCommentEmojiPicker(${post.id})" class="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-200">😊</button>
                        <input id="commentInput-${post.id}" type="text" placeholder="اكتب تعليقاً ممتعاً..." class="flex-grow bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        <button onclick="submitComment(${post.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl transition">إرسال</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', postHTML);
}

window.editComment = function(postId, commentIndex) {
    const post = posts.find(p => p.id === postId);
    if(post && post.comments[commentIndex]) {
        const newText = prompt("تعديل تعليقك:", post.comments[commentIndex].text);
        if (newText !== null && newText.trim() !== "") {
            post.comments[commentIndex].text = newText.trim();
            localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
            refreshUIs();
            document.getElementById(`commentsSection-${postId}`).classList.remove('hidden');
        }
    }
}

window.deleteComment = function(postId, commentIndex) {
    const post = posts.find(p => p.id === postId);
    if(post && post.comments[commentIndex]) {
        if (confirm("هل تريد بالتأكيد حذف تعليقك؟")) {
            post.comments.splice(commentIndex, 1);
            localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
            refreshUIs();
            document.getElementById(`commentsSection-${postId}`).classList.remove('hidden');
        }
    }
}

window.toggleCommentEmojiPicker = function(postId) {
    const picker = document.getElementById(`commentEmojiPicker-${postId}`);
    picker.classList.toggle('hidden');
}

window.insertCommentEmoji = function(postId, emoji) {
    const input = document.getElementById(`commentInput-${postId}`);
    input.value += emoji;
    document.getElementById(`commentEmojiPicker-${postId}`).classList.add('hidden');
    input.focus();
}

window.toggleChatEmojiPicker = function() {
    document.getElementById('chatEmojiPicker').classList.toggle('hidden');
}

window.insertChatEmoji = function(emoji) {
    const input = document.getElementById('chatInput');
    input.value += emoji;
    document.getElementById('chatEmojiPicker').classList.add('hidden');
    input.focus();
}

window.toggleCommentsSection = function(postId) {
    document.getElementById(`commentsSection-${postId}`).classList.toggle('hidden');
}

window.submitComment = function(postId) {
    const input = document.getElementById(`commentInput-${postId}`);
    const text = input.value.trim();
    if(!text) return;

    const post = posts.find(p => p.id === postId);
    if(post) {
        if(!post.comments) post.comments = [];
        const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
        const myProfileData = users[activeUser.name] || {};

        post.comments.push({
            author: activeUser.name,
            color: activeUser.color,
            avatarImg: myProfileData.avatarImg || null,
            text: text,
            time: timeStr
        });

        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        input.value = '';
        
        refreshUIs();
        document.getElementById(`commentsSection-${postId}`).classList.remove('hidden');
    }
}

function refreshUIs() {
    if (currentTab === 'feed') renderFeed();
    if (currentTab === 'profile') renderMyPrivatePosts();
    if (currentTab === 'bookmarks') renderBookmarks();
}

document.getElementById('btnPublish').addEventListener('click', () => {
    const input = document.getElementById('postInput');
    const content = input.value.trim();
    
    if (content || attachedMedia.data) {
        posts.unshift({
            id: Date.now(),
            author: activeUser.name,
            color: activeUser.color,
            content: content,
            mediaType: attachedMedia.type,
            mediaData: attachedMedia.data,
            likes: 0,
            likedBy: [],
            bookmarkedBy: [],
            comments: [],
            timestamp: Date.now(),
            time: "الآن",
            privacy: "public"
        });
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        clearAttachment();
        renderFeed();
        input.value = '';
    }
});

window.publishPrivatePost = function() {
    const input = document.getElementById('profilePostInput');
    const content = input.value.trim();
    const chosenPrivacy = document.getElementById('profilePostPrivacy').value;
    
    if (content || profileAttachedMedia.data) {
        posts.unshift({
            id: Date.now(),
            author: activeUser.name,
            color: activeUser.color,
            content: content,
            mediaType: profileAttachedMedia.type,
            mediaData: profileAttachedMedia.data,
            likes: 0,
            likedBy: [],
            bookmarkedBy: [],
            comments: [],
            timestamp: Date.now(),
            time: "الآن",
            privacy: chosenPrivacy
        });
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        clearProfileAttachment();
        renderMyPrivatePosts();
        input.value = '';
    }
}

window.deletePost = function(id) {
    if (confirm("هل أنت متأكد من حذف هذا المنشور؟")) {
        posts = posts.filter(p => p.id !== id);
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        refreshUIs();
    }
}

window.likePost = function(id) {
    const post = posts.find(p => p.id === id);
    if (post) {
        if(!post.likedBy) post.likedBy = [];
        const idx = post.likedBy.indexOf(activeUser.name);
        if (idx > -1) {
            post.likedBy.splice(idx, 1);
            post.likes = Math.max(0, post.likes - 1);
        } else {
            post.likedBy.push(activeUser.name);
            post.likes += 1;
        }
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        refreshUIs();
    }
}

window.toggleBookmark = function(id) {
    const post = posts.find(p => p.id === id);
    if (post) {
        if(!post.bookmarkedBy) post.bookmarkedBy = [];
        const idx = post.bookmarkedBy.indexOf(activeUser.name);
        if (idx > -1) {
            post.bookmarkedBy.splice(idx, 1);
        } else {
            post.bookmarkedBy.push(activeUser.name);
        }
        localStorage.setItem('freechat_posts_db', JSON.stringify(posts));
        refreshUIs();
    }
}

window.renderFriendsList = function() {
    const container = document.getElementById('friendsContainer');
    if (!container) return;
    container.innerHTML = '';
    const allUsers = Object.keys(users).filter(u => u !== activeUser.name);
    const myFriends = friendsData[activeUser.name] || [];

    const searchName = document.getElementById('friendSearchName').value.trim().toLowerCase();
    const searchAge = document.getElementById('friendSearchAge').value.trim();
    const searchLocation = document.getElementById('friendSearchLocation').value.trim().toLowerCase();

    const filteredUsers = allUsers.filter(username => {
        const userObj = users[username] || {};
        
        if (searchName && !username.toLowerCase().includes(searchName)) return false;
        if (searchAge && userObj.age !== searchAge) return false;

        if (searchLocation) {
            const userLoc = (userObj.location || "").toLowerCase();
            if (!userLoc.includes(searchLocation)) return false;
        }

        return true;
    });

    if (filteredUsers.length === 0) {
        container.innerHTML = `<div class="col-span-2 p-6 text-center text-gray-400 text-sm">لم يتم العثور على أي أعضاء بالخيارات المحددة.</div>`;
        return;
    }

    filteredUsers.forEach(username => {
        const isFriend = myFriends.includes(username);
        const userColor = users[username].color || 'bg-emerald-600';
        const userObj = users[username] || {};
        
        const bioSnippet = userObj.bio ? `<p class="text-[10px] text-gray-400 mt-0.5 line-clamp-1 max-w-[150px]">${userObj.bio}</p>` : '';
        const locSnippet = userObj.location ? `<span class="text-[9px] text-gray-500 block">📍 ${userObj.location}</span>` : '';
        const ageSnippet = userObj.age ? `<span class="text-[9px] text-gray-500 block">🎂 ${userObj.age} سنة</span>` : '';

        let friendAvatarHTML = `<div class="w-10 h-10 ${userColor} rounded-full flex items-center justify-center font-bold text-white shadow-sm overflow-hidden">${username[0]}</div>`;
        if(userObj.avatarImg) {
            friendAvatarHTML = `<div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm overflow-hidden bg-gray-200"><img src="${userObj.avatarImg}" class="w-full h-full object-cover rounded-full"></div>`;
        }

        const cardHTML = `
            <div class="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl hover:shadow-sm transition">
                <div class="flex items-center space-x-3 space-x-reverse">
                    ${friendAvatarHTML}
                    <div>
                        <h4 class="font-bold text-sm text-gray-800">${username}</h4>
                        ${bioSnippet}
                        <div class="flex gap-2 mt-1 flex-wrap">
                            ${locSnippet}
                            ${ageSnippet}
                        </div>
                        <span class="text-[10px] font-semibold text-emerald-600 block mt-0.5">${isFriend ? 'صديق مضاف 🤝' : 'عضو في freechat'}</span>
                    </div>
                </div>
                <div class="flex flex-col gap-1">
                    <button onclick="toggleFriend('${username}')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${isFriend ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-600 text-white hover:bg-emerald-700'}">
                        ${isFriend ? 'إزالة' : 'إضافة'}
                    </button>
                    ${isFriend ? `<button onclick="startPrivateChat('${username}')" class="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-bold transition">دردشة 💬</button>` : ''}
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHTML);
    });
}

window.toggleFriend = function(targetUser) {
    if (!friendsData[activeUser.name]) friendsData[activeUser.name] = [];
    const idx = friendsData[activeUser.name].indexOf(targetUser);
    if (idx > -1) {
        friendsData[activeUser.name].splice(idx, 1);
        if(currentChatPartner === targetUser) closeChatSidebar();
    } else {
        friendsData[activeUser.name].push(targetUser);
    }
    localStorage.setItem('freechat_friends_db', JSON.stringify(friendsData));
    renderFriendsList();
}

window.startPrivateChat = function(friendName) {
    currentChatPartner = friendName;
    document.getElementById('chatPlaceholder').classList.add('hidden');
    document.getElementById('chatSidebarContainer').classList.remove('hidden');
    document.getElementById('chatTitle').innerText = `💬 دردشة خاصة مع ${friendName}`;
    renderMessages();
}

window.closeChatSidebar = function() {
    currentChatPartner = null;
    document.getElementById('chatSidebarContainer').classList.add('hidden');
    document.getElementById('chatPlaceholder').classList.remove('hidden');
}

function renderMessages() {
    chatBox.innerHTML = '';
    if (!currentChatPartner) return;

    const filtered = privateMessages.filter(msg => 
        (msg.sender === activeUser.name && msg.receiver === currentChatPartner) ||
        (msg.sender === currentChatPartner && msg.receiver === activeUser.name)
    );

    if (filtered.length === 0) {
        chatBox.innerHTML = `<div class="text-center text-gray-400 py-6">اكتب رسالتك الأولى لبدء المحادثة الآمنة! 🔐</div>`;
    } else {
        filtered.forEach(msg => appendMessageUI(msg));
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

function appendMessageUI(msg) {
    const isMe = msg.sender === activeUser.name;
    const bgBubble = isMe ? 'bg-emerald-50 border-r-4 border-emerald-500' : 'bg-gray-100';
    const nameColor = isMe ? 'text-emerald-700' : 'text-blue-600';

    const msgHTML = `
        <div class="p-2.5 rounded-xl ${bgBubble}">
            <div class="flex justify-between items-center">
                <span class="font-bold text-[11px] ${nameColor}">${msg.sender}</span>
                <span class="text-[9px] text-gray-400">${msg.time}</span>
            </div>
            <p class="text-gray-700 mt-1 leading-relaxed">${msg.text}</p>
        </div>
    `;
    chatBox.insertAdjacentHTML('beforeend', msgHTML);
}

document.getElementById('btnSendChat').addEventListener('click', handleSendMessage);
document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
});

function handleSendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text || !currentChatPartner) return;

    const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
        sender: activeUser.name,
        receiver: currentChatPartner,
        text: text,
        color: activeUser.color,
        time: timeStr
    };

    privateMessages.push(newMsg);
    localStorage.setItem('freechat_private_msg', JSON.stringify(privateMessages));
    renderMessages();
    input.value = '';
}

function logout() {
    localStorage.removeItem('freechat_active_session');
    activeUser = null;
    currentChatPartner = null;
    closeChatSidebar();
    checkSession();
}

document.getElementById('btnLogout').addEventListener('click', () => {
    if (confirm("هل تريد تسجيل الخروج؟")) logout();
});

checkSession();