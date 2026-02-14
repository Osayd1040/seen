const guests = [
    {
        id: "12345",
        name: "John Doe",
        type: "VIP",
        status: "allowed"
    },
    {
        id: "67890",
        name: "Jane Smith",
        type: "Staff",
        status: "allowed"
    },
    {
        id: "11223",
        name: "Alice Johnson",
        type: "Guest",
        status: "allowed"
    },
    {
        id: "99999",
        name: "Banned Individual",
        type: "Guest",
        status: "banned"
    }
];

// Helper to find a guest
function findGuest(barcode) {
    return guests.find(guest => guest.id === barcode);
}
