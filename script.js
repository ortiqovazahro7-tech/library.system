
// ======================================
// 1. HTML ELEMENTLARINI TANLASH
// ======================================

const bookName = document.getElementById("bookName");
const authorName = document.getElementById("authorName");
const bookGenre = document.getElementById("bookGenre");
const bookImage = document.getElementById("bookImage");
const bookDescription = document.getElementById("bookDescription");

const addButton = document.getElementById("addButton");
const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const favoriteList = document.getElementById("favoriteList");
const adminRentalRequests = document.getElementById("adminRentalRequests");
const myRentalRequests = document.getElementById("myRentalRequests");

// ======================================
// 2. TOAST BILDIRISHNOMALARI
// ======================================

const toastStyle = document.createElement("style");

toastStyle.textContent = `
.toast-container {
    position: fixed;
    top: 25px;
    right: 25px;
    z-index: 99999;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.toast-message {
    min-width: 270px;
    max-width: 350px;
    padding: 16px 20px;
    color: white;
    background: #513827;
    border-left: 5px solid #C69B70;
    border-radius: 10px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.2);
    font-size: 14px;
    animation: toastShow 0.4s ease;
}

.toast-message.success {
    background: #4F6542;
    border-left-color: #A8BD85;
}

.toast-message.error {
    background: #92352F;
    border-left-color: #E9A49B;
}

.toast-message.info {
    background: #513827;
    border-left-color: #C69B70;
}

@keyframes toastShow {
    from { opacity: 0; transform: translateX(100%); }
    to { opacity: 1; transform: translateX(0); }
}

@keyframes toastHide {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(100%); }
}

@media (max-width: 480px) {
    .toast-container {
        left: 15px;
        right: 15px;
        top: 15px;
    }

    .toast-message {
        min-width: auto;
        max-width: none;
    }
}
`;

document.head.appendChild(toastStyle);

const toastContainer = document.createElement("div");
toastContainer.className = "toast-container";
document.body.appendChild(toastContainer);

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = "toast-message " + type;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(function() {
        toast.style.animation = "toastHide 0.4s ease forwards";

        setTimeout(function() {
            toast.remove();
        }, 400);
    }, 3000);
}

// ======================================
// 3. KITOBLARNI XOTIRADAN YUKLASH
// ======================================

let books = JSON.parse(localStorage.getItem("books")) || [];

books.forEach(function(book) {
    if (!book.description) book.description = "";
    if (!book.image) book.image = "";
    if (!book.name) book.name = "";
    if (!book.author) book.author = "";
    if (!book.genre) book.genre = "";
});

function saveBooks() {
    localStorage.setItem("books", JSON.stringify(books));
}

// ======================================
// 4. FOYDALANUVCHI VA SEVIMLILAR
// ======================================

function getCurrentUsername() {
    return localStorage.getItem("loggedInUser");
}

function getFavorites() {
    const username = getCurrentUsername();

    if (!username) return [];

    return JSON.parse(
        localStorage.getItem("favoriteBooks_" + username)
    ) || [];
}

function saveFavorites(favorites) {
    const username = getCurrentUsername();

    if (!username) return;

    localStorage.setItem(
        "favoriteBooks_" + username,
        JSON.stringify(favorites)
    );
}

function isFavorite(bookId) {
    return getFavorites().some(
        id => String(id) === String(bookId)
    );
}

function toggleFavorite(bookId, button) {
    if (!getCurrentUsername()) {
        showToast("Sevimlilarga qo'shish uchun avval tizimga kiring!", "error");
        return;
    }

    let favorites = getFavorites();
    const alreadyFavorite = isFavorite(bookId);

    if (alreadyFavorite) {
        favorites = favorites.filter(
            id => String(id) !== String(bookId)
        );
    } else {
        favorites.push(bookId);
    }

    saveFavorites(favorites);

    if (button) {
        button.textContent = alreadyFavorite ? "🤍" : "❤️";
        button.classList.remove("heart-pop");
        void button.offsetWidth;
        button.classList.add("heart-pop");

        button.disabled = true;

        showToast(
            alreadyFavorite
                ? "Kitob sevimlilardan olib tashlandi."
                : "Kitob sevimlilarga qo'shildi!",
            "success"
        );

        setTimeout(function() {
            filterBooks();
        }, 350);
    } else {
        filterBooks();
    }
}

function displayFavoriteBooks() {
    if (!favoriteList) return;

    favoriteList.innerHTML = "";

    const favorites = getFavorites();

    const favoriteBooks = books.filter(book =>
        favorites.some(id => String(id) === String(book.id))
    );

    if (favoriteBooks.length === 0) {
        favoriteList.innerHTML =
            "<p>Hozircha sevimli kitoblar tanlanmagan.</p>";
        return;
    }

    favoriteBooks.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card";

        if (book.image) {
            const image = document.createElement("img");
            image.src = book.image;
            image.alt = "Kitob muqovasi";
            card.appendChild(image);
        }

        const title = document.createElement("h4");
        title.textContent = book.name;

        const author = document.createElement("p");
        author.textContent = "Muallif: " + book.author;

        const genre = document.createElement("p");
        genre.textContent = "Janr: " + book.genre;

        const detailsButton = document.createElement("button");
        detailsButton.type = "button";
        detailsButton.className = "details-btn";
        detailsButton.textContent = "Batafsil";

        detailsButton.addEventListener("click", function() {
            showBookDetails(book.id);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "favorite-btn";
        removeButton.textContent = "❤️ Sevimlilardan olib tashlash";

        removeButton.addEventListener("click", function(event) {
            toggleFavorite(book.id, event.currentTarget);
        });

        card.append(
            title,
            author,
            genre,
            detailsButton,
            removeButton
        );

        favoriteList.appendChild(card);
    });
}

// ======================================
// 5. FOYDALANUVCHI ROLI
// ======================================

function isAdmin() {
    return localStorage.getItem("loggedInUser") === "admin";
}

// ======================================
// 6. PROFILNI YANGILASH
// ======================================

function updateProfile() {
    const username = getCurrentUsername();

    const profileUsername =
        document.getElementById("profileUsername");

    const profileRole =
        document.getElementById("profileRole");

    const profileAvatar =
        document.getElementById("profileAvatar");

    if (!username) return;

    if (profileUsername) {
        profileUsername.textContent = username;
    }

    if (isAdmin()) {
        if (profileRole) {
            profileRole.textContent = "👑 Administrator";
            profileRole.style.background = "#B88645";
        }

        if (profileAvatar) {
            profileAvatar.textContent = "👑";
        }
    } else {
        if (profileRole) {
            profileRole.textContent = "👤 Foydalanuvchi";
            profileRole.style.background = "#69734C";
        }

        if (profileAvatar) {
            profileAvatar.textContent = "👤";
        }
    }
}

// ======================================
// 7. KITOB OLISH VA QAYTARISH SO'ROVLARI
// ======================================

let rentalRequests =
    JSON.parse(localStorage.getItem("rentalRequests")) || [];

function saveRentalRequests() {
    localStorage.setItem(
        "rentalRequests",
        JSON.stringify(rentalRequests)
    );
}

function requestBook(bookId) {
    const username = getCurrentUsername();

    if (!username) {
        showToast("Kitob so'rash uchun avval tizimga kiring!", "error");
        return;
    }

    if (isAdmin()) {
        showToast("Admin kitob olish uchun so'rov yubora olmaydi.", "error");
        return;
    }

    const book = books.find(
        item => String(item.id) === String(bookId)
    );

    if (!book) {
        showToast("Kitob topilmadi!", "error");
        return;
    }

    const existing = rentalRequests.find(function(request) {
        return request.username === username &&
            String(request.bookId) === String(bookId) &&
            (
                request.status === "Kutilmoqda" ||
                request.status === "Tasdiqlandi" ||
                request.status === "Qaytarish so'rovi yuborildi"
            );
    });

    if (existing) {
        showToast("Siz bu kitob uchun allaqachon so'rov yuborgansiz!", "info");
        return;
    }

    rentalRequests.push({
        id: Date.now(),
        bookId: book.id,
        bookName: book.name,
        author: book.author,
        username: username,
        status: "Kutilmoqda",
        date: new Date().toLocaleString("uz-UZ")
    });

    saveRentalRequests();
    displayMyRentalRequests();
    updateRentalRequests();

    showToast("Kitob olish so'rovingiz adminga yuborildi!", "success");
}

function requestReturn(requestId) {
    const username = getCurrentUsername();

    if (!username || isAdmin()) {
        showToast("Bu amal oddiy foydalanuvchilar uchun!", "error");
        return;
    }

    const request = rentalRequests.find(function(item) {
        return String(item.id) === String(requestId) &&
            item.username === username;
    });

    if (!request) {
        showToast("So'rov topilmadi!", "error");
        return;
    }

    if (request.status !== "Tasdiqlandi") {
        showToast("Faqat tasdiqlangan kitobni qaytarish mumkin!", "error");
        return;
    }

    const confirmReturn = confirm(
        "Ushbu kitobni qaytarish so'rovini yubormoqchimisiz?"
    );

    if (!confirmReturn) return;

    request.status = "Qaytarish so'rovi yuborildi";
    request.returnRequestDate = new Date().toLocaleString("uz-UZ");

    saveRentalRequests();
    displayMyRentalRequests();
    updateRentalRequests();

    showToast("Kitobni qaytarish so'rovi adminga yuborildi!", "success");
}

function updateRentalRequests() {
    if (!adminRentalRequests) return;

    adminRentalRequests.innerHTML = "";

    if (!isAdmin()) {
        adminRentalRequests.style.display = "none";
        return;
    }

    adminRentalRequests.style.display = "block";

    if (rentalRequests.length === 0) {
        adminRentalRequests.textContent =
            "Hozircha kitob olish so'rovlari yo'q.";
        return;
    }

    rentalRequests.forEach(function(request) {
        const card = document.createElement("div");
        card.className = "rental-request-card";

        const info = document.createElement("p");

        info.textContent =
            "Foydalanuvchi: " + request.username +
            " | Kitob: " + request.bookName +
            " | Muallif: " + request.author +
            " | Sana: " + request.date +
            " | Holati: " + request.status;

        card.appendChild(info);

        if (request.status === "Kutilmoqda") {
            const approve = document.createElement("button");
            approve.type = "button";
            approve.textContent = "Tasdiqlash";

            approve.addEventListener("click", function() {
                changeRentalStatus(request.id, "Tasdiqlandi");
            });

            const reject = document.createElement("button");
            reject.type = "button";
            reject.textContent = "Rad etish";

            reject.addEventListener("click", function() {
                changeRentalStatus(request.id, "Rad etildi");
            });

            card.append(approve, reject);
        }

        if (request.status === "Qaytarish so'rovi yuborildi") {
            const returnButton = document.createElement("button");
            returnButton.type = "button";
            returnButton.textContent = "Qaytarildi";

            returnButton.addEventListener("click", function() {
                changeRentalStatus(request.id, "Qaytarildi");
            });

            card.appendChild(returnButton);
        }

        adminRentalRequests.appendChild(card);
    });
}

function displayMyRentalRequests() {
    if (!myRentalRequests) return;

    myRentalRequests.innerHTML = "";

    const username = getCurrentUsername();

    if (!username) {
        myRentalRequests.textContent =
            "So'rovlaringizni ko'rish uchun tizimga kiring.";
        return;
    }

    const mine = rentalRequests.filter(
        request => request.username === username
    );

    if (mine.length === 0) {
        myRentalRequests.textContent =
            "Siz hali kitob olish uchun so'rov yubormagansiz.";
        return;
    }

    mine.forEach(function(request) {
        const item = document.createElement("div");
        item.className = "rental-request-card";

        const info = document.createElement("p");

        info.textContent =
            request.bookName + " — " + request.author +
            " | Holati: " + request.status +
            " | Sana: " + request.date;

        item.appendChild(info);

        if (request.status === "Tasdiqlandi") {
            const returnButton = document.createElement("button");
            returnButton.type = "button";
            returnButton.className = "request-book-btn";
            returnButton.textContent = "📦 Kitobni qaytarish";

            returnButton.addEventListener("click", function() {
                requestReturn(request.id);
            });

            item.appendChild(returnButton);
        }

        myRentalRequests.appendChild(item);
    });
}

function changeRentalStatus(requestId, newStatus) {
    if (!isAdmin()) {
        showToast("So'rovlarni faqat admin boshqarishi mumkin!", "error");
        return;
    }

    const request = rentalRequests.find(
        item => String(item.id) === String(requestId)
    );

    if (!request) return;

    request.status = newStatus;

    if (newStatus === "Qaytarildi") {
        request.returnedDate = new Date().toLocaleString("uz-UZ");
    }

    saveRentalRequests();
    updateRentalRequests();
    displayMyRentalRequests();

    showToast("So'rov holati yangilandi: " + newStatus, "success");
}

// ======================================
// 8. DIZAYN SOZLAMALARI
// ======================================

const suggestionStyle = document.createElement("style");

suggestionStyle.textContent = `
.search-suggestions {
    display: none;
    width: 100%;
    background: #FFFCF6;
    border: 1px solid #DFCEB6;
    border-radius: 8px;
    margin-top: 5px;
    box-shadow: 0 4px 12px rgba(53,37,29,0.12);
    overflow: hidden;
    position: relative;
    z-index: 100;
}

.suggestion-item {
    padding: 12px 15px;
    cursor: pointer;
    border-bottom: 1px solid #DFCEB6;
    color: #382D25;
    font-size: 14px;
}

.suggestion-item:hover {
    background-color: #F7F0E4;
}

.suggestion-empty {
    padding: 12px 15px;
    color: #817366;
    font-size: 14px;
}

#favoriteList {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 14px;
    margin-top: 15px;
}

.favorite-btn {
    cursor: pointer;
}

#bookList .favorite-btn {
    width: 43px;
    height: 43px;
    padding: 0;
    border-radius: 50%;
    background: #F1E6D5;
    color: #B7473E;
    border: 1px solid #D9B8A5;
    font-size: 21px;
    box-shadow: 0 3px 8px rgba(53,37,29,0.12);
    transition: 0.25s ease;
}

#bookList .favorite-btn:hover {
    background: #F5DAD5;
    transform: scale(1.1);
}

#favoriteList .favorite-btn {
    background: #B7473E;
    color: white;
    margin-top: 8px;
}

#favoriteList .favorite-btn:hover {
    background: #92352F;
}

#bookList .favorite-btn:disabled,
#favoriteList .favorite-btn:disabled {
    opacity: 1;
    cursor: default;
}

@keyframes heartPop {
    0% { transform: scale(1); }
    35% { transform: scale(1.4); }
    65% { transform: scale(0.85); }
    100% { transform: scale(1); }
}

.heart-pop {
    animation: heartPop 0.35s ease;
}

.rental-request-card {
    background: #F7F0E4;
    border: 1px solid #DFCEB6;
    border-radius: 8px;
    padding: 12px;
    margin: 10px 0;
}

.rental-request-card button {
    margin: 5px 8px 0 0;
    cursor: pointer;
}

.request-book-btn {
    margin: 8px 0 0 8px;
    cursor: pointer;
}
`;

document.head.appendChild(suggestionStyle);

// ======================================
// 9. QIDIRUV TAKLIFLARI
// ======================================

const suggestionBox = document.createElement("div");
suggestionBox.className = "search-suggestions";

if (searchInput) {
    searchInput.insertAdjacentElement("afterend", suggestionBox);
}

function showSearchSuggestions() {
    if (!searchInput) return;

    const text = searchInput.value.trim().toLowerCase();
    suggestionBox.innerHTML = "";

    if (text === "") {
        suggestionBox.style.display = "none";
        return;
    }

    const matches = books.filter(function(book) {
        return book.name.toLowerCase().includes(text) ||
            book.author.toLowerCase().includes(text) ||
            book.genre.toLowerCase().includes(text);
    }).slice(0, 6);

    if (matches.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "suggestion-empty";
        emptyMessage.textContent = "Mos kitob topilmadi";

        suggestionBox.appendChild(emptyMessage);
        suggestionBox.style.display = "block";
        return;
    }

    matches.forEach(function(book) {
        const item = document.createElement("div");

        item.className = "suggestion-item";
        item.textContent = book.name + " — " + book.author;

        item.addEventListener("click", function() {
            searchInput.value = book.name;
            suggestionBox.style.display = "none";
            filterBooks();
        });

        suggestionBox.appendChild(item);
    });

    suggestionBox.style.display = "block";
}

// ======================================
// 10. STATISTIKALARNI YANGILASH
// ======================================

function updateStatistics() {
    const bookCount = document.getElementById("bookCount");
    const totalBooks = document.getElementById("totalBooks");
    const totalGenres = document.getElementById("totalGenres");
    const totalAuthors = document.getElementById("totalAuthors");

    if (bookCount) bookCount.textContent = books.length;
    if (totalBooks) totalBooks.textContent = books.length;

    const genres = new Set(
        books.map(book => book.genre.trim().toLowerCase())
    );

    if (totalGenres) totalGenres.textContent = genres.size;

    const authors = new Set(
        books.map(book => book.author.trim().toLowerCase())
    );

    if (totalAuthors) totalAuthors.textContent = authors.size;
}

// ======================================
// 11. KITOBLARNI EKRANGA CHIQARISH
// ======================================

function displayBooks(list = books) {
    if (!bookList) return;

    bookList.innerHTML = "";
    updateStatistics();

    if (list.length === 0) {
        bookList.innerHTML = "<p>Kitob topilmadi!</p>";
        displayFavoriteBooks();
        displayMyRentalRequests();
        return;
    }

    list.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card";

        if (book.image) {
            const image = document.createElement("img");
            image.src = book.image;
            image.alt = "Kitob muqovasi";
            card.appendChild(image);
        }

        const title = document.createElement("h4");
        title.textContent = book.name;

        const author = document.createElement("p");
        author.className = "book-author";
        author.textContent = "Muallif: " + book.author;

        const genre = document.createElement("p");
        genre.className = "book-genre";
        genre.textContent = "Janr: " + book.genre;

        const detailsButton = document.createElement("button");
        detailsButton.className = "details-btn";
        detailsButton.type = "button";
        detailsButton.textContent = "Batafsil";

        detailsButton.addEventListener("click", function() {
            showBookDetails(book.id);
        });

        const favoriteButton = document.createElement("button");
        favoriteButton.className = "favorite-btn";
        favoriteButton.type = "button";
        favoriteButton.textContent =
            isFavorite(book.id) ? "❤️" : "🤍";

        favoriteButton.title = isFavorite(book.id)
            ? "Sevimlilardan olib tashlash"
            : "Sevimlilarga qo'shish";

        favoriteButton.addEventListener("click", function(event) {
            toggleFavorite(book.id, event.currentTarget);
        });

        card.append(
            title,
            author,
            genre,
            detailsButton,
            favoriteButton
        );

        if (!isAdmin()) {
            const requestButton = document.createElement("button");

            requestButton.className = "request-book-btn";
            requestButton.type = "button";
            requestButton.textContent = "📚 Kitobni olish";

            requestButton.addEventListener("click", function() {
                requestBook(book.id);
            });

            card.appendChild(requestButton);
        }

        if (isAdmin()) {
            const editButton = document.createElement("button");

            editButton.className = "edit-btn";
            editButton.textContent = "Tahrirlash";
            editButton.type = "button";

            editButton.addEventListener("click", function() {
                editBook(book.id);
            });

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";
            deleteButton.textContent = "O'chirish";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function() {
                deleteBook(book.id);
            });

            card.append(editButton, deleteButton);
        }

        bookList.appendChild(card);
    });

    displayFavoriteBooks();
    displayMyRentalRequests();
}

// ======================================
// 12. KITOB QO'SHISH
// ======================================

if (addButton) {
    addButton.addEventListener("click", function() {
        if (!isAdmin()) {
            showToast("Kitob qo'shish faqat admin uchun!", "error");
            return;
        }

        const name = bookName.value.trim();
        const author = authorName.value.trim();
        const genre = bookGenre.value.trim();
        const description = bookDescription.value.trim();
        const file = bookImage.files[0];

        if (name === "" || author === "" || genre === "") {
            showToast("Iltimos, barcha asosiy maydonlarni to'ldiring!", "error");
            return;
        }

        function addNewBook(imageData) {
            books.push({
                id: Date.now(),
                name: name,
                author: author,
                genre: genre,
                image: imageData,
                description: description
            });

            saveBooks();
            filterBooks();
            updateAdminPanel();

            bookName.value = "";
            authorName.value = "";
            bookGenre.value = "";
            bookDescription.value = "";
            bookImage.value = "";

            showToast("Kitob muvaffaqiyatli qo'shildi!", "success");
        }

        if (file) {
            const reader = new FileReader();

            reader.onload = function(event) {
                addNewBook(event.target.result);
            };

            reader.readAsDataURL(file);
        } else {
            addNewBook("");
        }
    });
}

// ======================================
// 13. KITOBNI O'CHIRISH
// ======================================

function deleteBook(id) {
    if (!isAdmin()) {
        showToast("Kitobni o'chirish faqat admin uchun!", "error");
        return;
    }

    if (!confirm("Ushbu kitobni o'chirmoqchimisiz?")) return;

    books = books.filter(
        book => String(book.id) !== String(id)
    );

    saveBooks();
    filterBooks();
    updateAdminPanel();

    showToast("Kitob muvaffaqiyatli o'chirildi!", "success");
}

// ======================================
// 14. KITOBNI TAHRIRLASH
// ======================================

function editBook(id) {
    if (!isAdmin()) {
        showToast("Kitobni tahrirlash faqat admin uchun!", "error");
        return;
    }

    const book = books.find(
        item => String(item.id) === String(id)
    );

    if (!book) return;

    const newName = prompt("Kitob nomi:", book.name);
    if (newName === null) return;

    const newAuthor = prompt("Muallif:", book.author);
    if (newAuthor === null) return;

    const newGenre = prompt("Janr:", book.genre);
    if (newGenre === null) return;

    const newDescription = prompt(
        "Kitob haqida ma'lumot:",
        book.description || ""
    );

    if (newDescription === null) return;

    if (
        !newName.trim() ||
        !newAuthor.trim() ||
        !newGenre.trim()
    ) {
        showToast("Maydonlar bo'sh bo'lmasligi kerak!", "error");
        return;
    }

    book.name = newName.trim();
    book.author = newAuthor.trim();
    book.genre = newGenre.trim();
    book.description = newDescription.trim();

    saveBooks();
    filterBooks();
    updateAdminPanel();

    showToast("Kitob ma'lumotlari yangilandi!", "success");
}

// ======================================
// 15. QIDIRISH VA JANR BO'YICHA SARALASH
// ======================================

function filterBooks() {
    if (!searchInput || !genreFilter) {
        displayBooks(books);
        return;
    }

    const searchText = searchInput.value.toLowerCase();
    const selectedGenre = genreFilter.value;

    const filteredBooks = books.filter(function(book) {
        const matchesSearch =
            book.name.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText) ||
            book.genre.toLowerCase().includes(searchText);

        const matchesGenre =
            selectedGenre === "" ||
            book.genre === selectedGenre;

        return matchesSearch && matchesGenre;
    });

    displayBooks(filteredBooks);
}

if (searchInput) {
    searchInput.addEventListener("input", function() {
        filterBooks();
        showSearchSuggestions();
    });
}

if (genreFilter) {
    genreFilter.addEventListener("change", filterBooks);
}

document.addEventListener("click", function(event) {
    if (
        searchInput &&
        event.target !== searchInput &&
        !suggestionBox.contains(event.target)
    ) {
        suggestionBox.style.display = "none";
    }
});

// ======================================
// 16. KITOB HAQIDA BATAFSIL MA'LUMOT
// ======================================

function showBookDetails(id) {
    const book = books.find(
        item => String(item.id) === String(id)
    );

    if (!book) return;

    const modal = document.getElementById("bookModal");
    const modalBookInfo = document.getElementById("modalBookInfo");

    if (!modal || !modalBookInfo) return;

    modalBookInfo.innerHTML = "";

    if (book.image) {
        const image = document.createElement("img");
        image.src = book.image;
        image.alt = "Kitob muqovasi";
        modalBookInfo.appendChild(image);
    }

    const title = document.createElement("h2");
    title.textContent = book.name;

    const author = document.createElement("p");
    author.textContent = "Muallif: " + book.author;

    const genre = document.createElement("p");
    genre.textContent = "Janr: " + book.genre;

    const descriptionTitle = document.createElement("h3");
    descriptionTitle.textContent = "Kitob haqida";

    const description = document.createElement("p");
    description.textContent =
        book.description || "Hozircha tavsif kiritilmagan.";

    modalBookInfo.append(
        title,
        author,
        genre,
        descriptionTitle,
        description
    );

    modal.style.display = "flex";
}

// ======================================
// 17. BATAFSIL OYNANI YOPISH
// ======================================

function closeModal() {
    const modal = document.getElementById("bookModal");

    if (modal) {
        modal.style.display = "none";
    }
}

window.addEventListener("click", function(event) {
    const modal = document.getElementById("bookModal");

    if (modal && event.target === modal) {
        closeModal();
    }
});

// ======================================
// 18. LOGIN VA RO'YXATDAN O'TISH
// ======================================

const authSection = document.getElementById("authSection");

const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");

const registerUsername = document.getElementById("registerUsername");
const registerPassword = document.getElementById("registerPassword");

const loginButton = document.getElementById("loginButton");
const registerButton = document.getElementById("registerButton");

const authMessage = document.getElementById("authMessage");

let users = JSON.parse(
    localStorage.getItem("libraryUsers")
) || [];

// ======================================
// 19. ADMIN HISOBINI YARATISH
// ======================================

if (!users.some(
    user => user.username.toLowerCase() === "admin"
)) {
    users.push({
        username: "admin",
        password: "admin123"
    });

    localStorage.setItem(
        "libraryUsers",
        JSON.stringify(users)
    );
}

// ======================================
// 20. ADMIN PANELI
// ======================================

const adminPanel = document.getElementById("adminPanel");

function updateAdminPanel() {
    if (!adminPanel) return;

    if (isAdmin()) {
        adminPanel.style.display = "block";

        const adminBookCount =
            document.getElementById("adminBookCount");

        const adminUserCount =
            document.getElementById("adminUserCount");

        if (adminBookCount) {
            adminBookCount.textContent = books.length;
        }

        if (adminUserCount) {
            adminUserCount.textContent = users.length;
        }

        const userList =
            document.getElementById("adminUserList");

        if (userList) {
            userList.innerHTML = "";

            users.forEach(function(user) {
                const li = document.createElement("li");
                li.textContent = user.username;
                userList.appendChild(li);
            });
        }

        updateRentalRequests();
    } else {
        adminPanel.style.display = "none";
    }
}

// ======================================
// 21. FOYDALANUVCHI ROLIGA MOS RUXSATLAR
// ======================================

function updateRolePermissions() {
    const admin = isAdmin();

    const adminFields = [
        bookName,
        authorName,
        bookGenre,
        bookImage,
        bookDescription,
        addButton
    ];

    adminFields.forEach(function(element) {
        if (!element) return;

        element.style.display = admin ? "" : "none";

        const label = document.querySelector(
            `label[for="${element.id}"]`
        );

        if (label) {
            label.style.display = admin ? "" : "none";
        }
    });

    document.querySelectorAll("h2, h3, h4").forEach(function(heading) {
        const headingText = heading.textContent.toLowerCase();

        if (
            headingText.includes("yangi kitob qo'shish") ||
            headingText.includes("yangi kitob qo‘shish")
        ) {
            heading.style.display = admin ? "" : "none";
        }
    });

    filterBooks();
    updateAdminPanel();
}

// ======================================
// 22. SAYT QISMLARINI KO'RSATISH
// ======================================

function showApplication(isLoggedIn) {
    if (authSection) {
        authSection.style.display = isLoggedIn ? "none" : "flex";
    }

    const header = document.querySelector("header");
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");

    if (header) {
        header.style.display = isLoggedIn ? "block" : "none";
    }

    if (main) {
        main.style.display = isLoggedIn ? "block" : "none";
    }

    if (footer) {
        footer.style.display = isLoggedIn ? "block" : "none";
    }

    if (isLoggedIn) {
        updateProfile();
    }

    updateRolePermissions();
    updateRentalRequests();
    displayMyRentalRequests();
}

// ======================================
// 23. RO'YXATDAN O'TISH
// ======================================

if (registerButton) {
    registerButton.addEventListener("click", function() {
        const username = registerUsername.value.trim();
        const password = registerPassword.value.trim();

        if (username === "" || password === "") {
            authMessage.textContent =
                "Barcha maydonlarni to'ldiring!";

            authMessage.style.color = "red";
            showToast("Barcha maydonlarni to'ldiring!", "error");
            return;
        }

        if (username.toLowerCase() === "admin") {
            authMessage.textContent =
                "Bu login admin uchun ajratilgan!";

            authMessage.style.color = "red";
            showToast("Bu login admin uchun ajratilgan!", "error");
            return;
        }

        if (password.length < 6) {
            authMessage.textContent =
                "Parol kamida 6 ta belgidan iborat bo'lsin!";

            authMessage.style.color = "red";
            showToast("Parol kamida 6 ta belgidan iborat bo'lsin!", "error");
            return;
        }

        const existingUser = users.find(user =>
            user.username.toLowerCase() === username.toLowerCase()
        );

        if (existingUser) {
            authMessage.textContent =
                "Bu foydalanuvchi nomi band!";

            authMessage.style.color = "red";
            showToast("Bu foydalanuvchi nomi band!", "error");
            return;
        }

        users.push({
            username: username,
            password: password
        });

        localStorage.setItem(
            "libraryUsers",
            JSON.stringify(users)
        );

        authMessage.textContent =
            "Ro'yxatdan muvaffaqiyatli o'tdingiz!";

        authMessage.style.color = "green";

        showToast("Ro'yxatdan muvaffaqiyatli o'tdingiz!", "success");

        registerUsername.value = "";
        registerPassword.value = "";

        updateAdminPanel();
    });
}

// ======================================
// 24. TIZIMGA KIRISH
// ======================================

if (loginButton) {
    loginButton.addEventListener("click", function() {
        const username = loginUsername.value.trim();
        const password = loginPassword.value.trim();

        const user = users.find(function(item) {
            return item.username.toLowerCase() === username.toLowerCase() &&
                item.password === password;
        });

        if (user) {
            localStorage.setItem(
                "loggedInUser",
                user.username
            );

            authMessage.textContent =
                "Muvaffaqiyatli kirdingiz!";

            authMessage.style.color = "green";

            loginUsername.value = "";
            loginPassword.value = "";

            showApplication(true);

            showToast("Tizimga muvaffaqiyatli kirdingiz!", "success");
        } else {
            authMessage.textContent =
                "Login yoki parol noto'g'ri!";

            authMessage.style.color = "red";

            showToast("Login yoki parol noto'g'ri!", "error");
        }
    });
}

// ======================================
// 25. TIZIMDAN CHIQISH
// ======================================

function logout() {
    localStorage.removeItem("loggedInUser");
    location.reload();
}

// ======================================
// 26. PAROLNI KO'RISH/YASHIRISH
// ======================================

function addPasswordToggle(passwordInput) {
    if (
        !passwordInput ||
        passwordInput.dataset.toggleAdded === "true"
    ) {
        return;
    }

    const wrapper = document.createElement("div");

    wrapper.style.position = "relative";
    wrapper.style.width = "100%";
    wrapper.style.display = "block";

    passwordInput.parentNode.insertBefore(
        wrapper,
        passwordInput
    );

    wrapper.appendChild(passwordInput);

    passwordInput.dataset.toggleAdded = "true";
    passwordInput.type = "password";
    passwordInput.disabled = false;
    passwordInput.readOnly = false;
    passwordInput.style.display = "block";
    passwordInput.style.pointerEvents = "auto";
    passwordInput.style.position = "relative";
    passwordInput.style.zIndex = "1";
    passwordInput.style.width = "100%";
    passwordInput.style.boxSizing = "border-box";
    passwordInput.style.paddingRight = "45px";

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "👁️";

    button.style.position = "absolute";
    button.style.right = "10px";
    button.style.top = "50%";
    button.style.transform = "translateY(-50%)";
    button.style.zIndex = "2";
    button.style.background = "transparent";
    button.style.border = "none";
    button.style.cursor = "pointer";
    button.style.fontSize = "18px";

    wrapper.appendChild(button);

    button.addEventListener("click", function() {
        passwordInput.type =
            passwordInput.type === "password" ? "text" : "password";

        passwordInput.focus();
    });
}

addPasswordToggle(loginPassword);
addPasswordToggle(registerPassword);

// ======================================
// 27. SAYTNI ISHGA TUSHIRISH
// ======================================

function checkLoginStatus() {
    const loggedInUser =
        localStorage.getItem("loggedInUser");

    if (loggedInUser) {
        showApplication(true);
    } else {
        showApplication(false);
    }
}

displayBooks();
checkLoginStatus();
