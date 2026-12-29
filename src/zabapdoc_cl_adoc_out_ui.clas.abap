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
        DATA temp1 TYPE xsdboolean.
        temp1 = boolc( action = 'dispatch' OR action = 'cancel' ).
        result = temp1.
      WHEN 'failed'.
        DATA temp2 TYPE xsdboolean.
        temp2 = boolc( action = 'retry' OR action = 'cancel' ).
        result = temp2.
      WHEN 'sent'.
        DATA temp3 TYPE xsdboolean.
        temp3 = boolc( action = 'confirm' ).
        result = temp3.
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
