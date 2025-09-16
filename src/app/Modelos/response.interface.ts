export interface ResponseI {
  exito: string;
  mensaje: string;
  data: any;
}
export interface EntidadEncriptado {
  valor: string;
}

export interface FiltroCompuesto {
  tipo: number;
  gestor: string;
  estado: string;
  servicio: string;
  calificacion: string;
  exp_calificacion: string;
  estado_seguimiento: string;
  fecha_inicial: string;
  fecha_final: string;
  todas: boolean;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////

export interface PaisI {
    pais_id: number;
    pais_nombre: string;
    pais_codigo: string;
    pais_fecha_act: Date;
    pais_fecha_desact: Date;
    pais_fecha_in: Date;
    pais_fecha_mod: Date;
    pais_esactivo: string;
}

export interface ProvinciaI {
    pro_id: number;
    pais_id: number;
    pro_nombre: string;
    pro_codigo: string;
    pro_fecha_act: Date;
    pro_fecha_desact: Date;
    pro_fecha_in: Date;
    pro_fecha_mod: Date;
    pro_esactivo: string;
}

export interface CantonI {
    cant_id: number;
    pro_id: number;
    cant_codigo: string;
    cant_nombre: string;
    cant_fecha_act: Date;
    cant_fecha_desact: Date;
    cant_fecha_in: Date;
    cant_fecha_mod: Date;
    cant_esactivo: string;
}

export interface ParroquiaI {
    parr_id: number;
    cant_id: number;
    parr_codigo: string;
    parr_nombre: string;
    parr_fecha_act: Date;
    parr_fecha_desact: Date;
    parr_fecha_in: Date;
    parr_fecha_up: Date;
    parr_esactivo: string;
}

export interface CalificacionI {
    calf_id: number;
    calf_nombre: string;
    calf_rango_inicial: string;
    calf_rango_final: string;
    calf_fecha_act: Date;
    calf_fecha_desact: Date;
    calf_fecha_in: Date;
    calf_fecha_up: Date;
    calf_esactivo: string;
}

export interface ExpCalificacionI {
    exp_calf_id: number;
    exp_calf_descrpcion: string;
    exp_calf_fecha_act: Date;
    exp_calf_fecha_desact: Date;
    exp_calf_fecha_in: Date;
    exp_calf_fecha_up: Date;
    exp_calf_esactivo: string;
}

export interface EstadoSeguimientoI {
    ests_id: number;
    ests_descripcion: string;
    ests_observacion: string;
    ests_fecha_act: Date;
    ests_fecha_desact: Date;
    ests_fecha_in: Date;
    ests_fecha_mod: Date;
    ests_esactivo: string;
}

export interface EstadoI {
    est_id: number;
    est_descripcion: string;
    est_observacion: string;
    est_fecha_act: Date;
    est_fecha_desact: Date;
    est_fecha_in: Date;
    est_fecha_mod: Date;
    est_esactivo: string;
    est_nivel?: string;
}

export interface RolI {
    rol_id: number;
    rol_descripcion: string;
    rol_observacion: string;
    rol_fecha_act: Date;
    rol_fecha_desact: Date;
    rol_fecha_in: Date;
    rol_fecha_up: Date;
    rol_esactivo: string;
    detalle: any[];
}
export interface RolEI {
    rol_id: number;
    rol_descripcion: string;
    rol_observacion: string;
    rol_fecha_act: Date;
    rol_fecha_desact: Date;
    rol_fecha_in: Date;
    rol_fecha_up: Date;
    rol_esactivo: string;
    detalle: any[];
}
export interface RolESI {
    rol_id: number;
    rol_descripcion: string;
    rol_observacion: string;
    rol_fecha_act: Date;
    rol_fecha_desact: Date;
    rol_fecha_in: Date;
    rol_fecha_up: Date;
    rol_esactivo: string;
    detalle: any[];
}

export interface MenuI {
    men_id: number;
    men_descripcion: string;
    men_url: string;
    men_icono: string;
    men_fecha_act: Date;
    men_fecha_desact: Date;
    men_fecha_in: Date;
    men_fecha_mod: Date;
    men_esactivo: string;
}

export interface Tipo_ServicioI {
  tippserv_id: number;
  tippserv_nombre: string;
  tippserv_fecha_act: Date;
  tippserv_fecha_desact: Date;
  tippserv_fecha_in: Date;
  tippserv_fecha_up: Date;
  tippserv_esactivo: string;
}

export interface ServicioI {
  serv_id: number;
  tippserv_id: number;
  serv_nombre: string;
  serv_descripcion: string;
  serv_fecha_act: Date;
  serv_fecha_desact: Date;
  serv_fecha_in: Date;
  serv_fecha_mod: Date;
  serv_esactivo: string;
}

export interface GestorI {
  ges_id: number;
  ges_nombres: string;
  ges_apellidos: string;
  ges_esgestor: string;
  ges_observacion: string;
  ges_fecha_entrada: string;
  ges_fecha_salida: string;
  ges_fecha_act: Date;
  ges_fecha_desact: Date;
  ges_fecha_in: Date;
  ges_fecha_up: Date;
  ges_esactivo: string;
  ges_meta: string;
  detalle: any[];
}

export interface PersonaI {
  per_id: number;
  per_idtipodeidentificacion: number;
  per_identificacion: string;
  per_nombrecompleto: string;
  per_fechanacimiento: string;
  per_genero: string;
  per_idestadocivil: string;
  per_esempresa: string;
  per_descripcion: string;
  per_estado: string;
  per_id_ultima_gestion: number;
  per_fecha_ultima_gest: string;
  per_esdesea?: string;
  per_esvendido?: string;
  per_ges_id_contrato?: number;
  per_escontgenerado?: string;
  per_fecha_in: Date;
  per_fecha_mod: Date;
  per_fecha_act: Date;
  per_fecha_desact: Date;
  per_esactivo: string;
  per_fallecido: string;
  per_fecha_creacion: string;
  per_est_seguimiento?: string;
  per_id_contrato?: number;
}
export interface PersonAuxI {
  per_id: number;
  per_idtipodeidentificacion: number;
  per_identificacion: string;
  per_nombrecompleto: string;
  per_fechanacimiento: string;
  per_genero: string;
  per_idestadocivil: string;
  per_esempresa: string;
  per_descripcion: string;
  per_estado: string;
  per_id_ultima_gestion: number;
  per_fecha_ultima_gest: string;
  per_esdesea?: string;
  per_esvendido?: string;
  per_ges_id_contrato?: number;
  per_escontgenerado?: string;
  per_fecha_in: Date;
  per_fecha_mod: Date;
  per_fecha_act: Date;
  per_fecha_desact: Date;
  per_esactivo: string;
  per_fallecido: string;
  per_fecha_creacion: string;
  per_est_seguimiento?: string;
  per_id_contrato?: number;
  infosri_nombrecomercial:string;
  infosri_actividadeconomica:string;
  infosri_cedulareplegal:string;
  infosri_nombrereplegal:string;
  infosri_estadoruc:string;
  infosri_tipocontribuyente:string;
  servicio:Number;
  gestor:Number;
}
export interface InformacionExterna {
  informacion: any|PersonaI;
  telefonos: TelefonoI[];   // tipa si sabes el esquema
  correos:   CorreoI[];
  direcciones: DireccionI[];
}
export interface DataRoot {
  informacionExterna: InformacionExterna;
  informacionInterna: PersonaI;
  informacionSriInterno: InformacionSRII;
  informacionpsg:Persona_Gestor_ServicioI;
}

export interface BuscarPersonaResponse {
  exito: number;
  mensaje: string;
  data: {
    informacionExterna: any;
    informacionInterna: PersonaI;
    informacionSriInterno: InformacionSRII;
  };
}

export interface Persona_Gestor_ServicioI {
  pgs_id: number;
  serv_id: number;
  per_id: number;
  ges_idasignado: number;
  pgs_observacion: string;
  pgs_fecha_act: Date;
  pgs_fecha_desact: Date;
  pgs_fecha_in: Date;
  pgs_fecha_up: Date;  
  pgs_esactivo: string;
  pgs_estado_contacta: string;
  pgs_id_ultima_gestion: number;
  pgs_esaprobacion?: string;
  pgs_esnodesea?: string;
}

export interface Tipo_CorreoI {
  corr_tip_id: number;
  corr_tip_descripcion: string;
  corr_tip_fecha_act: Date;
  corr_tip_fecha_desact: Date;
  corr_tip_fecha_in: Date;
  corr_tip_fecha_up: Date;
  corr_tip_esactivo: string;
}

export interface CorreoI {
  cor_id: number;
  per_id: number;
  corr_tip_id: number;
  cor_mail: string;
  cor_predeterminado: string;
  cor_descripcion: string;
  cor_fecha_in: Date;
  cor_fecha_up: Date;
  cor_fecha_act: Date;
  cor_fecha_desact: Date;
  cor_esactivo: string;
  cor_origendatos: string;
}

export interface Tipo_TelefonoI {
  tiptelf_id: number;
  tiptelf_descripcion: string;
  tiptelf_fecha_act: Date;
  tiptelf_fecha_desact: Date;
  tiptelf_fecha_in: Date;
  tiptelf_fecha_mod: Date;
  tiptelf_esactivo: string;
}

export interface TelefonoI {
  telf_id: number;
  per_id: number;
  tiptelf_id: number;
  idoperadoratelefonica: string;
  telf_detalleplanoperadoratelefonica: string;
  telf_numero: string;
  telf_predeterminado: string;
  telf_estado: string;
  telf_descripcion: string;
  telf_esactivo: string;
  telf_fecha_in: Date;
  telf_fecha_mod: Date;
  telf_fecha_act: Date;
  telf_fecha_desact: Date;
  telf_origendatos: string;
}

export interface Tipo_LeadI {
  tplea_id: number;
  tplea_descripcion: string;
  tplea_observacion: string;
  tplea_fecha_in: Date;
  tplea_fecha_mod: Date;
  tplea_fecha_act: Date;
  tplea_fecha_desact: Date;
  tplea_esactivo: string;
}

export interface Tipo_DireccionI {
  dir_tip_id: number;
  dir_tip_descripcion: string;
  dir_tip_fecha_act: Date;
  dir_tip_fecha_desact: Date;
  dir_tip_fecha_in: Date;
  dir_tip_fecha_up: Date;
  dir_tip_esactivo: string;
}

export interface DireccionI {
  dir_id: number;
  per_id: number;
  dir_tip_id: number;
  dir_completa: string;
  dir_calle_principal: string;
  dir_calle_secundaria: string;
  dir_referencia: string;
  pais_id: number;
  pro_id: number;
  cant_id: number;
  parr_id: number;
  dir_observacion: string;
  dir_fecha_act: Date;
  dir_fecha_desact: Date;
  dir_fecha_in: Date;
  dir_fecha_up: Date;
  dir_esactivo: string; 
}

export interface DiasLaboralesI {
  diab_id: number;
  usr_id: number;
  dlab_dia: string;
  dlab_hora_entra: string;
  dlab_hora_salid: string;
  dlab_esactivo: string;
}

export interface UsuariosI {
  usr_id: number;
  rol_id: number;
  ges_id: number;
  usr_usuario: string;
  usr_password: string;
  usr_correo: string;
  usr_telefono: string;
  usr_img_url: string;
  usr_observacion: string;
  usr_fraccion_datos: string;
  usr_rango_datos: string;
  usr_lectura_escritura: string;
  usr_esgestor: string;
  usr_estasesion: string;
  usr_fecha_act: Date;
  usr_fecha_desact: Date;
  usr_fecha_in: Date;
  usr_fecha_up: Date;
  usr_esactivo: string;
  dias_laborales: DiasLaboralesI[];
}

export interface Producto_ServicioI {
  prodserv_id: number;
  serv_id: number;
  prodserv_nombre: string;
  prodserv_descripcion: string;
  prodserv_fecha_act: Date;
  prodserv_fecha_desact: Date;
  prodserv_esactivo: string;
}

export interface Plan_ServicioI {
  planserv_id: number;
  prodserv_id: number;
  planserv_nombre: string;
  planserv_descripcion: string;
  planserv_precio_fijo: string;
  planserv_numconsultas: string;
  planserv_meses: string;
  planserv_precio_x_consulta: string;
  planserv_precio_x_consulta_adicional: string;
  planserv_fecha_act: Date;
  planserv_fecha_desact: Date;
  planserv_esactivo: string;
}
 
export interface Contrato_VendidoI
{
    cont_ven_id:number;
    per_id:number;
    cont_ven_gestor_id: number;
    cli_con_id: number;
    cont_ven_gestor_in: string;
    cont_ven_gestor_up: string;
    cont_ven_gestor_rem: string;
    cont_ven_gestor_act: string;
    cont_ven_gestor_desact: string;
    cont_ven_fecha_in: Date;
    cont_ven_fecha_up: Date;
    cont_ven_fecha_gestion: Date;
    cont_ven_fecha_rem: Date;
    cont_ven_fecha_desact: Date;
    cont_ven_fecha_act: Date;
    cont_ven_esactivo: string;
}
export interface Tipo_GestionI
{
  tipo_gestion_id: number;
  tip_gest_nombre: string;
  tip_gest_descripcion: string;
  tip_gest_gestor_in: string;
  tip_gest_gestor_mod: string;
  tip_gest_gestor_rem: string;
  tip_gest_gestor_act: string;
  tip_gest_gestor_desact: string;
  tip_gest_fecha_in: Date;
  tip_gest_fecha_mod: Date;
  tip_gest_fecha_rem: Date;
  tip_gest_fecha_act: Date;
  tip_gest_fecha_desact: Date;
  tip_gest_esactivo: string;
}

export interface Actividad_ComercialI
{
  actividad_comercial_id: number;
  ac_nombre: string;
  ac_descripcion: string;
  ac_gestor_in: string;
  ac_gestor_mod: string;
  ac_gestor_rem: string;
  ac_gestor_act: string;
  ac_gestor_desact: string;
  ac_fecha_in: Date;
  ac_fecha_mod: Date;
  ac_fecha_rem: Date;
  ac_fecha_act: Date;
  ac_fecha_desact: Date;
  ac_esactivo: string;
}
export interface Medio_ContactadoI
{
  medio_contactado_id:  number;
  med_contac_nombre:  string;
  med_contac_descripcion: string;
  med_contac_gestor_in: string;
  med_contac_gestor_mod:  string;
  med_contac_rem: string;
  med_contac_gestor_act:  string;
  med_contac_gestor_desact: string;
  med_contac_fecha_in:  Date;
  med_contac_fecha_mod: Date;
  tmed_contac_fecha_rem:  Date;
  med_contac_fecha_act: Date;
  med_contac_fecha_desact:  Date;
  med_contac_esactivo:  string;
}

export interface GestionLlamadasI {
  gest_id: number;
  ges_id: number;
  serv_id: number;
  per_id: number;
  pgs_id: number;
  gest_id_gestor_asign: number;
  planserv_id: number;
  prodserv_id: number;
  calif_id: number;
  sco_id:number;
  gest_servicioTid: number;
  gest_cuentaCservico: string;
  gest_contesta: string;
  gest_califica: string;
  gest_volverallamar: string;
  gest_detalle: string;
  est_id: number;
  gest_llam_fecha_act: Date;
  gest_llam_fecha_desact: Date;
  gest_llam_fecha_in: Date;
  gest_llam_fecha_up: Date;
  gest_llam_fecha_gestion: Date;
  gest_llam_fecha_volverallamar: Date;
  gest_llam_contactos: string;
  gest_llam_correos: string;
  gest_esactivo: string;
  cli_con_id: number;
  tipo_gestion_id: number;
  medio_contactado_id: number;
  gest_num_consultas: string;
  gest_precio_tarifa: string;
}

export interface GestionLlamadasAuxI {
  gest_id: number;
  ges_id: number;
  serv_id: number;
  per_id: number;
  pgs_id: number;
  gest_id_gestor_asign: number;
  planserv_id: number;
  prodserv_id: number;
  gest_estadoruc: string;
  per_identificacion:string;
  tipoContribuyente:string;
  gest_nombrecomercial: string;
  gest_nombrereplegal: string;
  gest_cedulareplegal: string;
  gest_actividadeconomica: string;
  calif_id: number;
  sco_id: number;
  gest_servicioTid: number;
  gest_cuentaCservico: string;
  gest_contesta: string;
  gest_califica: string;
  gest_volverallamar: string;
  gest_detalle: string;
  est_id: number;
  gest_llam_fecha_act: Date;
  gest_llam_fecha_desact: Date;
  gest_llam_fecha_in: Date;
  gest_llam_fecha_up: Date;
  gest_llam_fecha_gestion: Date;
  gest_llam_fecha_volverallamar: Date;
  gest_llam_contactos: string;
  gest_llam_correos: string;
  gest_esactivo: string;
  cli_con_id: number;
  tipo_gestion_id: number;
  medio_contactado_id: number;
  gest_hora_volver_llamar: string;
  gest_tipoplan: string;
  gest_num_consultas: string;
  gest_precio_tarifa: string;
}

export interface Cliente_ContratoI
{
  cli_con_id: number;
  cont_id: number;
  ests_id: number;
  clicon_entrega_documentos_gestor?: string;
  clicon_entrega_documentos_coordinador?: string;
  clicon_gestor_in?: string;
  clicon_gestor_up?: string;
  clicon_gestor_rem?: string;
  clicon_gestor_act?: string;
  clicon_gestor_desact?: string;
  clicon_fecha_in?:Date;
  clicon_fecha_up?: Date;
  clicon_fecha_act?: Date;
  clicon_fecha_rem?: Date;
  clicon_fecha_desact?: Date;
  ges_id_interactua: number;
  clicon_esactivo?: string; 
}

export interface ContratoI
{
  cont_id: number;
  per_id: number;
  serv_id: number;
  cont_gestorquegenera: number;
  prodserv_id: number;
  planserv_id: number;
  tplea_id: number;
  cont_idgestion: number;
  calif_id: number;
  sco_id: number;
  cont_ruc: string;
  cont_razonsocial: string;
  cont_actividadcomercial: string;
  cont_contactos: string;
  cont_correos: string;
  cont_formapago: number;
  cont_direccion: string;
  cont_referencia: string;
  cont_precio: string;
  cont_consultas: string;
  cont_dardebaja: string;
  cont_referido: string;
  cont_tipo_plan: string;
  cont_gestor_in: string;
  cont_gestor_mod: string;
  cont_gestor_rem: string;
  cont_gestor_act: string;
  cont_gestor_desact: string;
  cont_fecha_in: Date;
  cont_fecha_mod: Date;
  cont_fecha_rem: Date;
  cont_fecha_act: Date;
  cont_fecha_desact: Date;
  cont_esactivo: string;
}
export interface ContratoAuxI
{
  cont_id: number;
  per_id: number;
  serv_id: number;
  cont_gestorquegenera: number;
  prodserv_id: number;
  planserv_id: number;
  tplea_id: number;
  cont_idgestion: number;
  calif_id: number;
  sco_id: number;
  cont_ruc: string;
  cont_razonsocial: string;
  cont_actividadcomercial: string;
  cont_contactos: string;
  cont_correos: string;
  cont_formapago: number;
  cont_direccion: string;
  cont_referencia: string;
  cont_tipo_plan: string;
  cont_precio: string;
  cont_consultas: string;
  cont_dardebaja: string;
  cont_referido: string;
  cont_gestor_in: string;
  cont_gestor_mod: string;
  cont_gestor_rem: string;
  cont_gestor_act: string;
  cont_gestor_desact: string;
  cont_fecha_in: Date;
  cont_fecha_mod: Date;
  cont_fecha_rem: Date;
  cont_fecha_act: Date;
  cont_fecha_desact: Date;
  cont_esactivo: string;
  generar: string;
}

export interface Cabercera_DocumentosI
{
  cab_doc_id: number;
  cli_con_id: number;
  cab_doc_gestorsubeid: number;
  cab_doc_aprobado: string;
  cab_doc_observacion?: string;
  cab_doc_gestor_in?: string;
  cab_doc_gestor_up?: string;
  cab_doc_gestor_rem?: string;
  cab_doc_gestor_act?: string;
  cab_doc_gestor_desact?: string;
  cab_doc_fecha_act?: Date;
  cab_doc_fecha_desact?:Date;
  cab_doc_fecha_in?: Date;
  cab_doc_fecha_rem?: Date;
  cab_doc_fecha_up?: Date;
  cab_doc_tipo?: string;
  cab_doc_esactivo?: string;
}

export interface Detalle_DocumentosI
{
  det_doc_id: number;
  cab_doc_id: number;
  det_doc_nombre?: string;
  det_doc_extension?: string;
  det_doc_ruta?: string;
  det_doc_observacion?: string;
  det_doc_gestor_in?: string;
  det_doc_gestor_up?: string;
  det_doc_gestor_rem?: string;
  det_doc_gestor_act?: string;
  det_doc_gestor_desact?: string;
  det_doc_fecha_act?: Date
  det_doc_fecha_desact?: Date;
  det_doc_fecha_in?: Date;
  det_doc_fecha_rem?: Date;
  det_doc_fecha_up?: Date;
  det_doc_esactivo: string;
}

export interface DetalleDocumentosI {
  det_doc_nombre?: string;
  det_doc_extension?: string;
  det_doc_ruta?: string;
  det_doc_observacion?: string;
  det_doc_esactivo?: string;
}

export interface CabeceraDocumentos {
  cab_doc_id:number,
  cli_con_id: number;
  cab_doc_gestorsubeid: number;
  cab_doc_aprobado: string;
  cab_doc_observacion?: string;
  cab_doc_tipo?: string;
  cab_doc_esactivo?: string;
  cab_doc_secarga?: string;
  contid: number;
  detalles: DetalleDocumentosI[];
}

export interface InformacionSRII {
  infosri_id: number;
  per_id: number;
  infosri_actividadeconomica: string;
  infosri_nombrecomercial: string;
  infosri_nombrereplegal: string;
  infosri_cedulareplegal: string;
  infosri_estadoruc: string;
  infosri_idtipoidentificacion: number;
  infosri_identificacion: string;
  infosri_tipocontribuyente: number;
  infosri_regimen: number;
  infosri_categoria: number;
  infosri_fecha_act: Date;
  infosri_fecha_desact: Date;
  infosri_fecha_in: Date;
  infosri_fecha_mod: Date;
  infosri_esactivo: string;
}

export interface CalificadorI {
  calif_id: number;
  calif_calificacion: string;
  calif_descripcion: string;
  calif_fecha_act: Date;
  calif_fecha_desact: Date;
  calif_fecha_in: Date;
  calif_fecha_up: Date;
  calif_esactivo: string;
}

export interface ScoreI {
  sco_id: number;
  calif_id: number;
  sco_score: number;
  sco_fecha_act: Date;
  sco_fecha_desact: Date;
  sco_fecha_in: Date;
  sco_fecha_up: Date;
  sco_esactivo: string;
}

////////////////////////////////////////////////  COMPLEMENTOS NECESARIOS ////////////////////////////////////////////////////////////
export interface AsignacionFiltroI {
  identificacion: string;
  nombres_cliente: string;
  servicio: number;
  gestor: number;
  codigo: number;
  rango: number;
  [key: string]: string | number | boolean;
}

export interface UploadFileI {
  archivo: File;
  url: string;
}

export interface GestionarPropio {
  tipo: number;
  identificacion: string;
  servicio: number;
  [key: string]: string | number | string[] | number[];
}

export interface GestionarPropioUnico {
  tipo: number;
  identificacion: string;
  servicio: string;
  [key: string]: string | number | string[] | number[];
}

export interface GestionarPropioContrato {
  tipo: number;
  identificacion: string;
  [key: string]: string | number | string[] | number[];
}

export interface FiltroAsignacionesGestores {
  tipo: number;
  identificacion: string;
  nombres_persona: string;
  servicio: number[];
  gestor: number;
  fecha_inicial: string;
  fecha_final: string
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface FiltroGestion {
  tipo: number;
  identificacion: string;
  nombres_persona: string;
  servicio: number[];
  gestor: number;
  estado: number;
  fecha_inicial: string;
  fecha_final: string;
  ultima_gestion: string;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface FiltroAsignacionesGestoresGestion {
  tipo: number;
  identificacion: string;
  nombres_persona: string;
  servicio: number[];
  gestor: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface FiltroAsignacionesGestoresContratos {
  tipo: number;
  identificacion: string;
  nombres_persona: string;
  gestor: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface FiltroBuscarAsignacionesGestores {
  identificacion: string;
  nombres_persona: string;
  servicio: number;
  gestor: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface GestionGC {
  identificacion: number;
  nombres_persona: string;
  servicio: number[];
  gestor: number;
  //estado: number;
  tipo: number;
  codigo: number;
  rango: number;  
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface ContratoPropio {
  tipo: number;
  identificacion: string;
  servicio: number;
  gestion: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}

export interface ContratoEditarPropio {
  tipo: number;
  identificacion: string;
  servicio: number;
  contrato: number;
  [key: string]: string | number | boolean | string[] | number[] | boolean[];
}
export interface ArchivoEliminar
{
  url:string
}
export interface cargarMasivaPersonaI
{
    per_identificacion:string
    per_nombrecompleto:string
    per_fechanacimiento:Date
    per_genero:string
    per_idestadocivil:string
    per_fallecido:string
    per_esempresa:string
    serv_id:number
}
export interface cargaMasivaPersonaTelefonoCorreoSri{
  per_identificacion?:string;
  razonSocial ?:string;
  telefono1 ?:string;
  telefono2 ?:string;
  telefono3?:string;
  telefono4?:string;
  telefono5 ?:string;
  correo1 ?:string;
  correo2 ?:string;
  provinciaNombre ?:string; 
  ESTADO_CONTRIBUYENTE?:string; 
  ACTIVIDAD_ECONOMICA?:string;
  serv_id:number;
}
export interface cargaMasivaLead
{
  lead_ruc?:string;
  lead_nombre_empresa ?:string;
  lead_nombres ?:string;
  lead_telefono ?:string;
  lead_ciudad?:string;
  lead_provincia?:string;
  lead_correo?:string;
  lead_direccion?:string;
  lead_mensaje?:string;
  lead_detalle ?:string; 
  lead_status?:string;
  serv_id:number;
}
export interface cargaMasivaAsignacion
{
    per_identificacion:string;
    serv_id:number;
    ges_idasignado:number;
    pgs_observacion:string;

}

export interface cargaMasiva {
  entidad: string;
  listado:
    | cargarMasivaPersonaI[]
    |TelefonoICU[]
    |CorreoICU[]
    |cargaMasivaAsignacion[]
    |cargaMasivaPersonaTelefonoCorreoSri[]
    |cargaMasivaLead[]
    
}
/*****************************INTERFACES PARA EL PROCESO DE CARGA DE DATOS************************************************ */
export interface PersonaICU {
  per_identificacion: string;
  per_nombrecompleto: string;
  per_fechanacimiento: string;
  per_genero: string;
  per_idestadocivil: string;
  per_fallecido: string;
  per_esempresa: string;
}

export interface PersonaTelefonoCorreoSRIICU
{
  per_identificacion?:string;
  razonSocial ?:string;
  telefono1 ?:string;
  telefono2 ?:string;
  telefono3?:string;
  telefono4?:string;
  telefono5 ?:string;
  correo1 ?:string;
  correo2 ?:string;
  provinciaNombre ?:string; 
  ESTADO_CONTRIBUYENTE?:string; 
  ACTIVIDAD_ECONOMICA?:string;
}
export interface Lead
{
  lead_ruc?:string;
  lead_nombre_empresa ?:string;
  lead_nombres ?:string;
  lead_telefono ?:string;
  lead_ciudad?:string;
  lead_provincia?:string;
  lead_correo?:string;
  lead_direccion?:string;
  lead_mensaje?:string;
  lead_detalle ?:string; 
  lead_status?:string; 
}
export interface TelefonoICU {
per_identificacion:string;
tiptelf_id:number;
telf_numero:string;
}
export interface CorreoICU {
per_identificacion:string;
corr_tip_id:number;
cor_mail:string
}
export interface AsignacionICU {
per_identificacion:string;
ges_idasignado:number;
pgs_observacion:string;
}
/********************************************CLASS************************************************************************ */
export class clsPersona implements PersonaICU
{
  per_identificacion: string;
  per_nombrecompleto: string;
  per_fechanacimiento: string;
  per_genero: string;
  per_idestadocivil: string;
  per_fallecido: string;
  per_esempresa: string;
  constructor()
  {
    this.per_identificacion='';
    this.per_nombrecompleto='';
    this.per_fechanacimiento='';
    this.per_genero='1',
    this.per_idestadocivil='1';
    this.per_fallecido='0';
    this.per_esempresa='';
  }
}
export class clsPersonaTelefonoCorreoSRI implements PersonaTelefonoCorreoSRIICU
{
  per_identificacion?:string;
  razonSocial ?:string;
  telefono1 ?:string;
  telefono2 ?:string;
  telefono3?:string;
  telefono4?:string;
  telefono5 ?:string;
  correo1 ?:string;
  correo2 ?:string;
  provinciaNombre ?:string; 
  ESTADO_CONTRIBUYENTE?:string; 
  ACTIVIDAD_ECONOMICA?:string;
  constructor()
  {
    this.per_identificacion='';
    this.razonSocial='';
    this.telefono1='';
    this.telefono2='',
    this.telefono3='';
    this.telefono4='',
    this.telefono5='';
    this.correo1='',
    this.correo2='',
    this.provinciaNombre='';
    this.ESTADO_CONTRIBUYENTE='';
    this.ACTIVIDAD_ECONOMICA='';
  }
}
export class clsLead implements Lead
{
  lead_ruc?:string;
  lead_nombre_empresa ?:string;
  lead_nombres ?:string;
  lead_telefono ?:string;
  lead_ciudad?:string;
  lead_provincia?:string;
  lead_correo?:string;
  lead_direccion?:string;
  lead_mensaje?:string;
  lead_detalle ?:string; 
  lead_status?:string; 
  constructor()
  {
    this.lead_ruc='';
    this.lead_nombre_empresa='';
    this.lead_nombres='';
    this.lead_telefono='',
    this.lead_ciudad='';
    this.lead_provincia='',
    this.lead_correo='';
    this.lead_direccion='',
    this.lead_mensaje='',
    this.lead_detalle='';
    this.lead_status='';
  }
}
export class clsTelefono implements TelefonoICU
{
  per_identificacion:string;
  tiptelf_id:number;
  telf_numero:string;
  constructor()
  {
    this.per_identificacion='';
    this.tiptelf_id=0;
    this.telf_numero='';
  }
}
export class clsCorreo implements CorreoICU
{
  per_identificacion:string;
  corr_tip_id:number;
  cor_mail:string
  constructor()
  {
    this.per_identificacion='';
    this.corr_tip_id=0;
    this.cor_mail='';
  }
}
export class clsAsignacion implements AsignacionICU
{
  per_identificacion:string;
  ges_idasignado:number;
  pgs_observacion:string;
  constructor()
  {
    this.per_identificacion='';
    this.ges_idasignado=0;
    this.pgs_observacion='';
  }
}

