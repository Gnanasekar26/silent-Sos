// @desc    Emit new SOS alert to all admin and police dashboards
const emitNewSOSAlert = (io, alertData) => {
  io.emit('new_sos_alert', {
    alertId: alertData._id,
    user: {
      name: alertData.user.name,
      phone: alertData.user.phone,
    },
    location: {
      latitude: alertData.location.latitude,
      longitude: alertData.location.longitude,
    },
    triggerMethod: alertData.triggerMethod,
    status: alertData.status,
    time: alertData.createdAt,
  });

  console.log(`📡 New SOS Alert emitted: ${alertData._id}`);
};

// @desc    Emit live location update to dashboards
const emitLocationUpdate = (io, locationData) => {
  io.emit('victim_location_update', {
    userId: locationData.userId,
    sosAlertId: locationData.sosAlertId,
    latitude: locationData.latitude,
    longitude: locationData.longitude,
    accuracy: locationData.accuracy,
    speed: locationData.speed,
    timestamp: locationData.timestamp,
  });
};

// @desc    Emit alert status update to specific user room
const emitAlertStatusUpdate = (io, userId, alertId, status) => {
  // Emit to specific user room
  io.to(userId.toString()).emit('alert_status_update', {
    alertId,
    status,
    message: getStatusMessage(status),
    updatedAt: new Date(),
  });

  // Also emit to all dashboards
  io.emit('alert_status_changed', {
    alertId,
    status,
    updatedAt: new Date(),
  });

  console.log(`📡 Alert ${alertId} status updated to: ${status}`);
};

// @desc    Emit when authority accepts a case
const emitAuthorityAssigned = (io, userId, authorityData) => {
  io.to(userId.toString()).emit('authority_assigned', {
    message: 'Help is on the way!',
    authority: {
      name: authorityData.name,
      phone: authorityData.phone,
    },
    assignedAt: new Date(),
  });

  console.log(`📡 Authority assigned notification sent to user: ${userId}`);
};

// @desc    Get human readable status message
const getStatusMessage = (status) => {
  const messages = {
    active: '🚨 Your SOS alert is active. Help is being notified.',
    on_the_way: '🚓 Authority is on the way to your location!',
    resolved: '✅ Your case has been resolved. You are safe now.',
    false_alarm: '⚠️ Alert marked as false alarm.',
  };
  return messages[status] || 'Status updated';
};

// @desc    Setup all socket events - call this in server.js
const setupSocketEvents = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    // User joins their personal room using userId
    socket.on('join_room', (userId) => {
      socket.join(userId);
      console.log(`👤 User ${userId} joined room`);
    });

    // Police/Admin joins dashboard room
    socket.on('join_dashboard', (role) => {
      socket.join(`dashboard_${role}`);
      console.log(`🖥️ ${role} joined dashboard room`);
    });

    // Receive location update from mobile app
    socket.on('send_location', (data) => {
      // Broadcast to all dashboards
      io.emit('victim_location_update', {
        userId: data.userId,
        sosAlertId: data.sosAlertId,
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: new Date(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};

module.exports = {
  setupSocketEvents,
  emitNewSOSAlert,
  emitLocationUpdate,
  emitAlertStatusUpdate,
  emitAuthorityAssigned,
};
