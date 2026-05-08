const notifications = [];
const maxNotifications = 10;
const maxUnreadToShow = 5;
const container = document.getElementById('notifications-container');

const eventSource = new EventSource('http://localhost:3001/notifications');

eventSource.onmessage = function(event) {
    const notification = JSON.parse(event.data);
    console.log('Received notification:', notification);

    notification.read = false;
    notification.id = Date.now() + Math.random();

    if (notifications.length < maxNotifications) {
        notifications.unshift(notification);
        displayNotifications();
    }
};

eventSource.onerror = function(error) {
    console.error('EventSource failed:', error);
};

function displayNotifications() {
    container.innerHTML = '';

    const unreadNotifications = notifications.filter(n => !n.read).slice(0, maxUnreadToShow);

    if (unreadNotifications.length === 0) {
        container.innerHTML = 'No unread notifications';
        return;
    }

    unreadNotifications.forEach((notification, index) => {
        const notificationEl = document.createElement('div');
        notificationEl.textContent = `${index + 1}. ID: ${notification.id}, Timestamp: ${notification.timestamp}, Message: ${notification.message}, Type: ${notification.type}`;
        notificationEl.onclick = function() {
            markAsRead(notification.id);
        };
        container.appendChild(notificationEl);
    });

    const totalUnread = notifications.filter(n => !n.read).length;
    if (totalUnread > maxUnreadToShow) {
        const moreEl = document.createElement('div');
        moreEl.textContent = `... and ${totalUnread - maxUnreadToShow} more unread notifications`;
        container.appendChild(moreEl);
    }
}

function markAsRead(notificationId) {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        displayNotifications();
    }
}
