CLASS ltcl_test DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS scenario FOR TESTING.
    METHODS actions_of_queued FOR TESTING.
    METHODS actions_of_failed FOR TESTING.
    METHODS actions_of_sent FOR TESTING.
    METHODS unknown_state FOR TESTING.
ENDCLASS.

CLASS ltcl_test IMPLEMENTATION.
  METHOD scenario.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `queued`
      action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `cancelled`
      action = `issue` ) ).
  ENDMETHOD.

  METHOD actions_of_queued.
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `queued`
      action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `queued`
      action = `retry` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `queued`
      action = `cancel` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `queued`
      action = `confirm` ) ).
  ENDMETHOD.

  METHOD actions_of_failed.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `failed`
      action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `failed`
      action = `retry` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `failed`
      action = `cancel` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `failed`
      action = `confirm` ) ).
  ENDMETHOD.

  METHOD actions_of_sent.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `sent`
      action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `sent`
      action = `retry` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `sent`
      action = `cancel` ) ).
    cl_abap_unit_assert=>assert_true( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `sent`
      action = `confirm` ) ).
  ENDMETHOD.

  METHOD unknown_state.
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = ``
      action = `dispatch` ) ).
    cl_abap_unit_assert=>assert_false( zabapdoc_cl_adoc_out_ui=>allowed(
      state  = `QUEUED`
      action = `dispatch` ) ).
  ENDMETHOD.
ENDCLASS.
