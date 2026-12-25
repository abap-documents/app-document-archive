CLASS ltcl_test DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS scenario FOR TESTING.
ENDCLASS.
CLASS ltcl_test IMPLEMENTATION.
  METHOD scenario.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state = `queued` action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed( state = `cancelled` action = `issue` ) ).
  ENDMETHOD.
ENDCLASS.
