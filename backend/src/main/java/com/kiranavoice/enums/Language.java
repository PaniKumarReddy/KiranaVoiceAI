package com.kiranavoice.enums;

public enum Language {

    ENGLISH("en-IN"),
    HINDI("hi-IN"),
    TELUGU("te-IN"),
    KANNADA("kn-IN"),
    TAMIL("ta-IN");

    private final String languageCode;

    Language(String languageCode) {
        this.languageCode = languageCode;
    }

    public String getLanguageCode() {
        return languageCode;
    }

}