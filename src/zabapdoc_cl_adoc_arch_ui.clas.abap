CLASS zabapdoc_cl_adoc_arch_ui DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    "! Tells whether an action is available for an archived revision.
    "! @parameter state | State of the revision: draft, approved or issued
    "! @parameter action | Action: approve, issue or cancel
    "! @parameter result | abap_true if the action is available, abap_false also for an unknown state or action
    CLASS-METHODS allowed
      IMPORTING
        state         TYPE string
        action        TYPE string
      RETURNING
        VALUE(result) TYPE abap_bool.
ENDCLASS.

CLASS zabapdoc_cl_adoc_arch_ui IMPLEMENTATION.
  METHOD allowed.
    CASE state.
      WHEN 'draft'.
        DATA temp1 TYPE xsdboolean.
        temp1 = boolc( action = 'approve' ).
        result = temp1.
      WHEN 'approved'.
        DATA temp2 TYPE xsdboolean.
        temp2 = boolc( action = 'issue' OR action = 'cancel' ).
        result = temp2.
      WHEN 'issued'.
        DATA temp3 TYPE xsdboolean.
        temp3 = boolc( action = 'issue' OR action = 'cancel' ).
        result = temp3.
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
