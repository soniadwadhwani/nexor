package com.nexor.app;

/** What every form returns. `detail` is optional extra text (for example the risk category). */
public record Receipt(String referenceId, String message, String detail) {}
