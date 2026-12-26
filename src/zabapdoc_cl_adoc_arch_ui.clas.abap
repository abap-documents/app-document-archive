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
        result = xsdbool( action = 'approve' ).
      WHEN 'approved'.
        result = xsdbool( action = 'issue' OR action = 'cancel' ).
      WHEN 'issued'.
        result = xsdbool( action = 'issue' OR action = 'cancel' ).
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
