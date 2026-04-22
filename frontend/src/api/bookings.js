import api from './auth';

export const getBookings = async () => {
    return await api.get('bookings/');
};

export const createBooking = async (data) => {
    return await api.post('bookings/', data);
};

export const updateBookingStatus = async (id, status) => {
    return await api.patch(`bookings/${id}/update_status/`, { status });
};
