CLASS zabapdoc_cl_adoc_out_ui DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS allowed IMPORTING state TYPE string action TYPE string RETURNING VALUE(result) TYPE abap_bool.
ENDCLASS.

CLASS zabapdoc_cl_adoc_out_ui IMPLEMENTATION.
  METHOD allowed.
    CASE state.
      WHEN 'queued'. result = xsdbool( action = 'dispatch' OR action = 'cancel' ).
      WHEN 'failed'. result = xsdbool( action = 'retry' OR action = 'cancel' ).
      WHEN 'sent'. result = xsdbool( action = 'confirm' ).
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
