const form = document.getElementById('item-form');
const inputValue = document.querySelector('input.form-input');
const itemList = document.querySelector('ul.items');
const clearBtn = document.getElementById('clear');
const itemFilter = document.getElementById('filter');
let editMode = false;
const formBtn = form.querySelector('button');

function displayItems() {
    let itemsFromStorage = getItemsFromStorage();
    itemsFromStorage.forEach((item) => {
        addItemToDOM(item);
    })
    checkUI();
}

function addItemSubmit(e) {
    e.preventDefault();
    const newItem = inputValue.value;
    if (newItem === '') {
        alert('Please enter an item');
        return;
    }

    // Check edit mode
    if (editMode) {
        // Get the item that is being edited and remove it from the DOM and the local storage
        let itemToUpdate = document.querySelector('li.edit-mode');
        removeItemFromStorage(itemToUpdate.textContent);
        itemToUpdate.remove();
    } else if (checkListForDuplicate(newItem)) {
        alert('Item is already in the list!');
        return;
    }

    // Create item DOM element
    addItemToDOM(newItem);
    // Adding item to the local storage
    addItemToStorage(newItem);

    checkUI();
    inputValue.value = '';
}

function addItemToDOM(item) {
    // Creating the new list item
    const newItem = document.createElement('li');
    newItem.appendChild(document.createTextNode(item));
    newItem.appendChild(createListBtn());
    // Appending new item to the list
    itemList.appendChild(newItem);
}

function createListBtn() {
    const btn = document.createElement('button');
    btn.className = "remove-item btn-link text-red"
    btn.appendChild(createListIcon());
    return btn;
}

function createListIcon() {
    const icon = document.createElement('i');
    icon.className = "fa-solid fa-xmark";
    return icon;
}

function addItemToStorage(item) {
    let itemsFromStorage = getItemsFromStorage();

    itemsFromStorage.push(item); // push the new item onto the array (which is why we had to parse the data into an array in the first place)

    // Convert to a JSON string so we can store it again in local storage
    localStorage.setItem('items', JSON.stringify(itemsFromStorage));
}

function getItemsFromStorage() {
    let itemsFromStorage;
    if (localStorage.getItem('items') === null) {
        itemsFromStorage = [];
    } else {
        itemsFromStorage = JSON.parse(localStorage.getItem('items')); // returns an array from the stringified object in local storage
    }
    return itemsFromStorage;
}

function onClickItem(e) {
    if (e.target.tagName === 'I') {
        removeItem(e.target.parentElement.parentElement);
    } else {
        setItemToEdit(e.target);
    }
}

function setItemToEdit(item) {
    editMode = true;

    itemList.querySelectorAll('li').forEach((i) => i.classList.remove('edit-mode'));

    item.classList.add('edit-mode');
    formBtn.innerHTML = '<i class="fa-solid fa-pen"</i> Update Item';
    formBtn.style.backgroundColor = '#228B22'
    inputValue.value = item.textContent;
}

function removeItem(item) {
    if (confirm('Remove item?')) {
        // Remove item from the DOM
        item.remove();
        // Remove item from storage
        removeItemFromStorage(item.textContent);
        checkUI();
    }
}

function removeItemFromStorage(item) {
    let itemsFromStorage = getItemsFromStorage();
    // Filter out the item that we want to remove
    itemsFromStorage = itemsFromStorage.filter((i) => i !== item);

    // Return data back into local storage
    localStorage.setItem('items', JSON.stringify(itemsFromStorage));
}

// Arrow function because why not
const clearItems = () => {
    while (itemList.firstChild) {
        itemList.removeChild(itemList.firstChild);
    }

    // Clear all from local storage
    localStorage.removeItem('items');

    checkUI();
}

function filterItems(e) {
    const input = e.target.value.toLowerCase();
    const items = document.querySelectorAll('li');
    items.forEach((item) => {
        const itemText = item.firstChild.textContent.toLowerCase(); // gets the first child within the tag container, which is the text in this case
        if (itemText.indexOf(input) === -1) { // hide the item from the list if the input is not found within items text
            item.style.display = 'none';
        } else {
            item.style.display = 'flex'; // show item if input is a substring within the item text
        }
    })
}

function checkListForDuplicate(item) {
    const itemsFromStorage = getItemsFromStorage();
    return itemsFromStorage.includes(item);
}

function checkUI() {
    const items = document.querySelectorAll('li');
    if (items.length === 0) {
        clearBtn.style.display = 'none';
        itemFilter.style.display = 'none';
    }
    else {
        clearBtn.style.display = 'block';
        itemFilter.style.display = 'block';
    }

    editMode = false;
    formBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Item';
    formBtn.style.backgroundColor = '#333';
}

// Initialize app. This function removes these event listeners from the global scope
function init() {
    form.addEventListener('submit', addItemSubmit);
    itemList.addEventListener('click', onClickItem);
    clearBtn.addEventListener('click', clearItems);
    itemFilter.addEventListener('input', filterItems);
    document.addEventListener('DOMContentLoaded', displayItems);

    checkUI(); // checkUI() runs when the page first loads
}
init();

localStorage.setItem('name', 'Nate'); // This will stay even when the page is reloaded because it is stored in local storage