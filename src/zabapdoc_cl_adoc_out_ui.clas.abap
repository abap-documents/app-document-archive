CLASS zabapdoc_cl_adoc_out_ui DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    "! Tells whether an action is available for an output job.
    "! @parameter state | State of the job: queued, failed or sent
    "! @parameter action | Action: dispatch, retry, cancel or confirm
    "! @parameter result | abap_true if the action is available, abap_false also for an unknown state or action
    CLASS-METHODS allowed
      IMPORTING
        state         TYPE string
        action        TYPE string
      RETURNING
        VALUE(result) TYPE abap_bool.
ENDCLASS.

CLASS zabapdoc_cl_adoc_out_ui IMPLEMENTATION.
  METHOD allowed.
    CASE state.
      WHEN 'queued'.
        result = xsdbool( action = 'dispatch' OR action = 'cancel' ).
      WHEN 'failed'.
        result = xsdbool( action = 'retry' OR action = 'cancel' ).
      WHEN 'sent'.
        result = xsdbool( action = 'confirm' ).
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
