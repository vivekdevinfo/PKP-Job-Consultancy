package com.pkp.careerconnect.identity;

public enum Role {
    CANDIDATE,
    EMPLOYER,
    RECRUITER,
    CONSULTANT,
    ADMIN,
    SUPER_ADMIN;

    /** Roles a member of the public may choose at sign-up. Staff roles are granted by an admin. */
    public boolean selfRegistrable() {
        return this == CANDIDATE || this == EMPLOYER;
    }
}
