'use strict';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const elements = {
    alertContainer: document.querySelector('#alertContainer'),
    bookCount: document.querySelector('#bookCount'),
    booksTableBody: document.querySelector('#booksTableBody'),
    loadingIndicator: document.querySelector('#loadingIndicator'),
    tableContainer: document.querySelector('#tableContainer'),
    refreshButton: document.querySelector('#refreshButton'),
    addBookButton: document.querySelector('#addBookButton'),
    livreModalElement: document.querySelector('#livreModal'),
    livreModalLabel: document.querySelector('#livreModalLabel'),
    livreForm: document.querySelector('#livreForm'),
    livreId: document.querySelector('#livreId'),
    submitButton: document.querySelector('#submitButton')
};

let books = [];

class ApiError extends Error {
    constructor(message, status, errors = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (options.body) {
        headers.set('Content-Type', 'application/json');
        headers.set('Accept', 'application/json');
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers
        });
    } catch {
        throw new ApiError('Impossible de joindre le serveur. Vérifiez que Laravel est démarré.', 0);
    }

    const text = await response.text();
    let payload = {};

    if (text) {
        try {
            payload = JSON.parse(text);
        } catch {
            throw new ApiError('Le serveur a renvoyé une réponse invalide.', response.status);
        }
    }

    if (!response.ok) {
        throw new ApiError(
            payload.message || 'Une erreur est survenue.',
            response.status,
            payload.errors || {}
        );
    }

    return payload;
}

function extractBooks(payload) {
    if (Array.isArray(payload)) {
        return payload;
    }

    if (Array.isArray(payload.data)) {
        return payload.data;
    }

    if (Array.isArray(payload.livres)) {
        return payload.livres;
    }

    return [];
}

function extractBook(payload) {
    if (payload.data && typeof payload.data === 'object') {
        return payload.data;
    }

    if (payload.livre && typeof payload.livre === 'object') {
        return payload.livre;
    }

    return payload;
}

function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.setAttribute('role', 'alert');

    const text = document.createElement('span');
    text.textContent = message;
    alert.append(text);

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'btn-close';
    closeButton.setAttribute('aria-label', 'Fermer');
    closeButton.dataset.bsDismiss = 'alert';
    alert.append(closeButton);

    elements.alertContainer.replaceChildren(alert);

    window.setTimeout(() => {
        alert.classList.remove('show');
        window.setTimeout(() => alert.remove(), 150);
    }, 5000);
}

function formatPrice(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return '-';
    }

    return new Intl.NumberFormat('fr-MA', {
        style: 'currency',
        currency: 'MAD'
    }).format(number);
}

function createActionButton(action, bookId, icon, label, buttonClass) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn ${buttonClass} action-button`;
    button.dataset.action = action;
    button.dataset.id = String(bookId);
    button.setAttribute('aria-label', label);
    button.title = label;

    const iconElement = document.createElement('i');
    iconElement.className = `bi ${icon}`;
    button.append(iconElement);

    return button;
}

function renderBooks() {
    elements.bookCount.textContent = String(books.length);
    elements.booksTableBody.replaceChildren();

    if (books.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 5;
        cell.className = 'text-center text-secondary py-5';
        cell.textContent = 'Aucun livre dans le catalogue.';
        row.append(cell);
        elements.booksTableBody.append(row);
        return;
    }

    for (const book of books) {
        const row = document.createElement('tr');

        const titleCell = document.createElement('td');
        titleCell.className = 'fw-semibold';
        titleCell.textContent = book.titre;

        const authorCell = document.createElement('td');
        authorCell.textContent = book.auteur;

        const priceCell = document.createElement('td');
        priceCell.className = 'text-end';
        priceCell.textContent = formatPrice(book.prix);

        const quantityCell = document.createElement('td');
        quantityCell.className = 'text-end';
        quantityCell.textContent = String(book.quantite);

        const actionsCell = document.createElement('td');
        actionsCell.className = 'text-end';
        actionsCell.append(
            createActionButton('edit', book.id, 'bi-pencil', 'Modifier', 'btn-outline-primary me-2'),
            createActionButton('delete', book.id, 'bi-trash', 'Supprimer', 'btn-outline-danger')
        );

        row.append(titleCell, authorCell, priceCell, quantityCell, actionsCell);
        elements.booksTableBody.append(row);
    }
}

async function loadBooks() {
    elements.loadingIndicator.classList.remove('d-none');
    elements.tableContainer.classList.add('d-none');

    try {
        const payload = await apiRequest('/livres');
        books = extractBooks(payload);
        renderBooks();
        elements.tableContainer.classList.remove('d-none');
    } catch (error) {
        showAlert(error.message, 'danger');
    } finally {
        elements.loadingIndicator.classList.add('d-none');
    }
}

function clearValidationErrors() {
    elements.livreForm.querySelectorAll('.is-invalid').forEach((field) => {
        field.classList.remove('is-invalid');
    });

    elements.livreForm.querySelectorAll('.invalid-feedback').forEach((feedback) => {
        feedback.textContent = '';
    });
}

function displayValidationErrors(errors) {
    clearValidationErrors();

    for (const [fieldName, messages] of Object.entries(errors)) {
        const field = elements.livreForm.elements.namedItem(fieldName);

        if (!field) {
            continue;
        }

        field.classList.add('is-invalid');
        const feedback = field.parentElement.querySelector('.invalid-feedback');

        if (feedback) {
            feedback.textContent = Array.isArray(messages) ? messages.join(' ') : String(messages);
        }
    }
}

function openAddModal() {
    elements.livreForm.reset();
    elements.livreId.value = '';
    clearValidationErrors();
    elements.livreModalLabel.textContent = 'Ajouter un livre';
    elements.submitButton.textContent = 'Ajouter';
}

function openEditModal(bookId) {
    const book = books.find((item) => String(item.id) === String(bookId));

    if (!book) {
        showAlert('Livre introuvable.', 'danger');
        return;
    }

    elements.livreForm.reset();
    clearValidationErrors();
    elements.livreId.value = String(book.id);
    elements.livreForm.elements.titre.value = book.titre ?? '';
    elements.livreForm.elements.auteur.value = book.auteur ?? '';
    elements.livreForm.elements.prix.value = book.prix ?? '';
    elements.livreForm.elements.quantite.value = book.quantite ?? '';
    elements.livreModalLabel.textContent = 'Modifier le livre';
    elements.submitButton.textContent = 'Enregistrer';

    bootstrap.Modal.getOrCreateInstance(elements.livreModalElement).show();
}

async function saveBook(event) {
    event.preventDefault();
    clearValidationErrors();

    const bookId = elements.livreId.value;
    const payload = {
        titre: elements.livreForm.elements.titre.value.trim(),
        auteur: elements.livreForm.elements.auteur.value.trim(),
        prix: Number(elements.livreForm.elements.prix.value),
        quantite: Number(elements.livreForm.elements.quantite.value)
    };

    elements.submitButton.disabled = true;

    try {
        const path = bookId ? `/livres/${bookId}` : '/livres';
        const response = await apiRequest(path, {
            method: bookId ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        });

        extractBook(response);
        bootstrap.Modal.getOrCreateInstance(elements.livreModalElement).hide();
        await loadBooks();
        showAlert(bookId ? 'Livre modifié avec succès.' : 'Livre ajouté avec succès.');
    } catch (error) {
        if (error.status === 422) {
            displayValidationErrors(error.errors);
            showAlert('Veuillez corriger les informations saisies.', 'danger');
        } else {
            showAlert(error.message, 'danger');
        }
    } finally {
        elements.submitButton.disabled = false;
    }
}

async function deleteBook(bookId) {
    const book = books.find((item) => String(item.id) === String(bookId));

    if (!book || !window.confirm(`Supprimer « ${book.titre} » ?`)) {
        return;
    }

    try {
        await apiRequest(`/livres/${bookId}`, { method: 'DELETE' });
        await loadBooks();
        showAlert('Livre supprimé avec succès.');
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

elements.addBookButton.addEventListener('click', openAddModal);
elements.refreshButton.addEventListener('click', loadBooks);
elements.livreForm.addEventListener('submit', saveBook);

elements.booksTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');

    if (!button) {
        return;
    }

    if (button.dataset.action === 'edit') {
        openEditModal(button.dataset.id);
    }

    if (button.dataset.action === 'delete') {
        deleteBook(button.dataset.id);
    }
});

loadBooks();