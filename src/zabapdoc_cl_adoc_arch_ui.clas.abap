CLASS zabapdoc_cl_adoc_arch_ui DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS allowed IMPORTING state TYPE string action TYPE string RETURNING VALUE(result) TYPE abap_bool.
ENDCLASS.

CLASS zabapdoc_cl_adoc_arch_ui IMPLEMENTATION.
  METHOD allowed.
    CASE state.
      WHEN 'draft'. DATA temp1 TYPE xsdboolean.
                    temp1 = boolc( action = 'approve' ).
                    result = temp1.
      WHEN 'approved'. DATA temp2 TYPE xsdboolean.
                       temp2 = boolc( action = 'issue' OR action = 'cancel' ).
                       result = temp2.
      WHEN 'issued'. DATA temp3 TYPE xsdboolean.
                     temp3 = boolc( action = 'issue' OR action = 'cancel' ).
                     result = temp3.
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
