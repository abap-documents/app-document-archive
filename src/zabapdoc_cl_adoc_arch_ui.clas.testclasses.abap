CLASS ltcl_test DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS scenario FOR TESTING.
    METHODS actions_of_draft FOR TESTING.
    METHODS actions_of_approved FOR TESTING.
    METHODS actions_of_issued FOR TESTING.
    METHODS unknown_state FOR TESTING.
ENDCLASS.

CLASS ltcl_test IMPLEMENTATION.
  METHOD scenario.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `draft`
      action = `approve` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `cancelled`
      action = `issue` ) ).
  ENDMETHOD.

  METHOD actions_of_draft.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `draft`
      action = `approve` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `draft`
      action = `issue` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `draft`
      action = `cancel` ) ).
  ENDMETHOD.

  METHOD actions_of_approved.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `approved`
      action = `approve` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `approved`
      action = `issue` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `approved`
      action = `cancel` ) ).
  ENDMETHOD.

  METHOD actions_of_issued.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `issued`
      action = `approve` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `issued`
      action = `issue` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `issued`
      action = `cancel` ) ).
  ENDMETHOD.

  METHOD unknown_state.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = ``
      action = `approve` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_arch_ui=>allowed(
      state  = `DRAFT`
      action = `approve` ) ).
  ENDMETHOD.
ENDCLASS.
