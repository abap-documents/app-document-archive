CLASS ltcl_test DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS scenario FOR TESTING.
ENDCLASS.
CLASS ltcl_test IMPLEMENTATION.
  METHOD scenario.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state = `draft` action = `approve` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed( state = `cancelled` action = `issue` ) ).
  ENDMETHOD.
ENDCLASS.
