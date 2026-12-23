CLASS zabapdoc_cl_adoc_arch_ui DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS allowed IMPORTING state TYPE string action TYPE string RETURNING VALUE(result) TYPE abap_bool.
ENDCLASS.

CLASS zabapdoc_cl_adoc_arch_ui IMPLEMENTATION.
  METHOD allowed.
    CASE state.
      WHEN 'draft'. result = xsdbool( action = 'approve' ).
      WHEN 'approved'. result = xsdbool( action = 'issue' OR action = 'cancel' ).
      WHEN 'issued'. result = xsdbool( action = 'issue' OR action = 'cancel' ).
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
