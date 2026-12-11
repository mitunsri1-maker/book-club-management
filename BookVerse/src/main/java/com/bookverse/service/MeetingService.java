package com.bookverse.service;

import com.bookverse.dao.MeetingDAO;
import com.bookverse.model.Meeting;
import com.bookverse.util.ValidationUtil;

import java.sql.SQLException;
import java.util.List;

/**
 * Business logic layer for club Meeting scheduling, cancellation, and attendance tracking.
 */
public class MeetingService {

    private final MeetingDAO meetingDAO = new MeetingDAO();

    public List<Meeting> getAllMeetings() throws SQLException {
        return meetingDAO.findAll();
    }

    public Meeting scheduleMeeting(Meeting meeting) throws SQLException {
        validateMeeting(meeting);
        if (ValidationUtil.isNullOrBlank(meeting.getStatus())) {
            meeting.setStatus("Upcoming");
        }
        return meetingDAO.insert(meeting);
    }

    public boolean updateMeeting(Meeting meeting) throws SQLException {
        if (meeting == null || meeting.getMeetingId() <= 0) {
            throw new IllegalArgumentException("Valid meeting selection is required.");
        }
        validateMeeting(meeting);
        return meetingDAO.update(meeting);
    }

    public boolean cancelMeeting(Meeting meeting) throws SQLException {
        meeting.setStatus("Cancelled");
        return meetingDAO.update(meeting);
    }

    public boolean deleteMeeting(int meetingId) throws SQLException {
        return meetingDAO.delete(meetingId);
    }

    public void registerMember(int meetingId, int memberId) throws SQLException {
        meetingDAO.registerMember(meetingId, memberId);
    }

    public boolean markAttendance(int meetingId, int memberId, boolean attended) throws SQLException {
        return meetingDAO.markAttendance(meetingId, memberId, attended);
    }

    public List<String[]> getAttendees(int meetingId) throws SQLException {
        return meetingDAO.findAttendees(meetingId);
    }

    private void validateMeeting(Meeting meeting) {
        if (meeting.getBookId() <= 0) {
            throw new IllegalArgumentException("Please select a featured book for the meeting.");
        }
        if (ValidationUtil.isNullOrBlank(meeting.getMeetingTitle())) {
            throw new IllegalArgumentException("Meeting title is required.");
        }
        if (meeting.getMeetingDate() == null) {
            throw new IllegalArgumentException("Meeting date is required.");
        }
        if (meeting.getMeetingTime() == null) {
            throw new IllegalArgumentException("Meeting time is required.");
        }
        if (ValidationUtil.isNullOrBlank(meeting.getLocation())) {
            throw new IllegalArgumentException("Meeting location is required.");
        }
    }
}
