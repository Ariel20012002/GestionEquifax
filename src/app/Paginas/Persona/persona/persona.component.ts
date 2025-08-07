import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map, min } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { PersonaI } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-persona',
  templateUrl: './persona.component.html',
  styleUrl: './persona.component.css'
})
export class PersonaComponent implements OnInit {
  constructor(
    private api: ApiService, 
    private alerta: Alertas, 
    public Fechas: Fechas,
    public validar: TipoDeTexto
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);

    // Detecta cambios en el checkbox
    this.PersonaForms.get('per_esempresa')?.valueChanges.subscribe(valor => {
      this.esEmpresaSeleccionada = valor;
    });

    // Cargar valor inicial (por si ya viene del patchValue)
    this.esEmpresaSeleccionada = this.PersonaForms.get('per_esempresa')?.value;
  } 

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'persona';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  esEmpresaSeleccionada: boolean = true;

   // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificacion',
    'Nombre',
    'Nombre Incompleto',
    'Estado',
  ];

  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }

  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(
      this.txtBusqueda.value!.toUpperCase()
    );
  }
// ****************************************** OTROS ELEMENTOS *****************************************************************
  TipoIdentificacion: any[] = [
    { id: 1, name: 'Cedula', value:'1'},
    { id: 2, name: 'Ruc', value:'2'},
    { id: 3, name: 'Pasaporte', value:'3'},
  ];
  Genero: any[] = [
    { id: 1, name: 'Hombre', value:'M' },
    { id: 2, name: 'Mujer', value:'F' },
    { id: 3, name: 'No responder', value:'3' },
  ];
  EstadoCivil: any[] = [
    { id: 1, name: 'Soltero/a', value:'1' },
    { id: 2, name: 'Casado/a', value:'2' },
    { id: 3, name: 'Divorciado/a', value:'3' },
    { id: 4, name: 'Viudo/a', value:'4' },
    { id: 5, name: 'Union-Libre', value:'5' },
    { id: 6, name: 'No especificado', value:'6' },
  ];
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaPersona: PersonaI[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this. ListaPersona = [];
      this.FraccionDatos = 0;
    }

    this. ListaPersona = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this. ListaPersona = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaPersona.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this. ListaPersona.length;
            this.FraccionarValores(
              this. ListaPersona,
              this.ConstanteFraccion
            );
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Identificacion') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number){
    this. ListaPersona = [];
    this.loading = true;

    this.api
      .GetPersonaFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaPersona = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaPersona.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this. ListaPersona.length;
            this.FraccionarValores(
              this. ListaPersona,
              this.ConstanteFraccion
            );
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }
  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  PersonaForms = new FormGroup({
    per_id: new FormControl(0, Validators.required),
    per_identificacion: new FormControl('', Validators.required),
    per_nombrecompleto: new FormControl('', Validators.required),
    per_fechanacimiento: new FormControl(this.Fechas.fecha()),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fecha_act: new FormControl(this.Fechas.fecha()),
    per_fecha_desact: new FormControl(this.Fechas.fecha()),
    per_fecha_in: new FormControl(this.Fechas.fecha()),
    per_fecha_mod: new FormControl(this.Fechas.fecha()),
    per_estado: new FormControl(''),
    per_id_ultima_gestion: new FormControl(0),
    per_fecha_creacion: new FormControl(this.Fechas.fecha()),
    per_esactivo: new FormControl(true),
    per_fallecido: new FormControl(true),
  }
  ,
  {
    validators: [
      this.validar.ValidatorTipo_Identificacion(
        'per_identificacion',
        'per_idtipodeidentificacion'
      ),
    ],
  });

  ResetPersonaForms() {
    this.PersonaForms.reset({
      per_id: 0,
      per_identificacion: '',
      per_nombrecompleto: '',
      per_fechanacimiento:'',
      per_idtipodeidentificacion: '',
      per_genero: '',
      per_idestadocivil: '',
      per_descripcion: '',
      per_esempresa: true,
      per_fecha_act: this.Fechas.fecha(),
      per_fecha_desact: this.Fechas.fecha(),
      per_fecha_in: this.Fechas.fecha(),
      per_fecha_mod: this.Fechas.fecha(),
      per_estado: '',
      per_id_ultima_gestion: 0,
      per_fecha_creacion:'',
      per_esactivo: true,
      per_fallecido: true,
    });
  }

  ActDesControles(num:number) {
    if(num === 0) { //inactivos
      this.PersonaForms.get('per_id')?.disable()
      this.PersonaForms.get('per_idtipodeidentificacion')?.disable()
      this.PersonaForms.get('per_identificacion')?.disable()
      this.PersonaForms.get('per_nombrecompleto')?.disable()
      this.PersonaForms.get('per_fechanacimiento')?.disable()
      this.PersonaForms.get('per_genero')?.disable()
      this.PersonaForms.get('per_idestadocivil')?.disable()
      this.PersonaForms.get('per_esempresa')?.disable()
      this.PersonaForms.get('per_descripcion')?.disable()
      this.PersonaForms.get('per_fecha_act')?.disable()
      this.PersonaForms.get('per_fecha_desact')?.disable()
      this.PersonaForms.get('per_fecha_in')?.disable()
      this.PersonaForms.get('per_fecha_mod')?.disable()
      this.PersonaForms.get('per_estado')?.disable();
      this.PersonaForms.get('per_id_ultima_gestion')?.disable();
      this.PersonaForms.get('per_fecha_creacion')?.disable();
      this.PersonaForms.get('per_esactivo')?.disable()
      this.PersonaForms.get('per_fallecido')?.disable()
    }
    if(num === 1) { //activos
      this.PersonaForms.get('per_id')?.enable()
      this.PersonaForms.get('per_idtipodeidentificacion')?.enable()
      this.PersonaForms.get('per_identificacion')?.enable()
      this.PersonaForms.get('per_nombrecompleto')?.enable()
      this.PersonaForms.get('per_fechanacimiento')?.enable()
      this.PersonaForms.get('per_genero')?.enable()
      this.PersonaForms.get('per_idestadocivil')?.enable()
      this.PersonaForms.get('per_esempresa')?.enable()
      this.PersonaForms.get('per_descripcion')?.enable()
      this.PersonaForms.get('per_fecha_act')?.enable()
      this.PersonaForms.get('per_fecha_desact')?.enable()
      this.PersonaForms.get('per_fecha_in')?.enable()
      this.PersonaForms.get('per_fecha_mod')?.enable()
      this.PersonaForms.get('per_estado')?.enable();
      this.PersonaForms.get('per_id_ultima_gestion')?.enable();
      this.PersonaForms.get('per_fecha_creacion')?.enable();
      this.PersonaForms.get('per_esactivo')?.enable()
      this.PersonaForms.get('per_fallecido')?.enable()
    }
    if(num === 2) { //edicion
      this.PersonaForms.get('per_idtipodeidentificacion')?.enable()
      this.PersonaForms.get('per_identificacion')?.enable()
      this.PersonaForms.get('per_nombrecompleto')?.enable()
      this.PersonaForms.get('per_fechanacimiento')?.enable()
      this.PersonaForms.get('per_genero')?.enable()
      this.PersonaForms.get('per_idestadocivil')?.enable()
      this.PersonaForms.get('per_esempresa')?.enable()
      this.PersonaForms.get('per_descripcion')?.enable()
      this.PersonaForms.get('per_fecha_creacion')?.enable()
      this.PersonaForms.get('per_esactivo')?.enable()
      this.PersonaForms.get('per_fallecido')?.enable()
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2)
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2)
      
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0)
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos:any) {
    console.log(datos)
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];
    if (this.esEmpresaSeleccionada) {
      datos.per_genero = '3';           // No responder
      datos.per_idestadocivil = '6';    // No especificado
      datos.per_fallecido = '2';        // Código especial
    } else {
      datos.per_genero = datos.per_genero[0];              
      datos.per_idestadocivil = datos.per_idestadocivil[0]; 
      datos.per_fallecido = datos.per_fallecido.toString() === 'true' ? '1' : '0';
    }

    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);
    datos.per_fecha_creacion = datos.per_fecha_creacion == '' ? minDate : datos.per_fecha_creacion;
    datos.per_esactivo = datos.per_esactivo.toString() === 'true' ? '1' : '0';
    datos.per_esempresa = datos.per_esempresa.toString() === 'true' ? '1' : '0';
    /*
    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_genero = datos.per_genero[0];
    datos.per_idestadocivil = datos.per_idestadocivil[0];
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);

    datos.per_esactivo =
    datos.per_esactivo.toString() === 'true' ? '1' : '0';

    datos.per_esempresa =
    datos.per_esempresa.toString() === 'true' ? '1' : '0';


    datos.per_fallecido =
    datos.per_fallecido.toString() === 'true' ? '1' : '0';

    datos.per_fecha_creacion = datos.per_fecha_creacion == '' ? minDate : datos.per_fecha_creacion;
    */
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutPersona(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1){
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            }
            else { 
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    } else {      
      this.api
        .PostPersona(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1){
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            }
            else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
            
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }



  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: PersonaI) {
    elemento.per_esactivo = (
      elemento.per_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutPersona(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: PersonaI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.per_esactivo = '3';
        this.api.PutPersona(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    console.log(datos);
    this.PersonaForms.patchValue({
      per_id: datos.per_id,
      per_idtipodeidentificacion: datos.per_idtipodeidentificacion,
      per_identificacion: datos.per_identificacion,
      per_nombrecompleto: datos.per_nombrecompleto,
      per_fechanacimiento: this.Fechas.fechaActualCortaEnvio(datos.per_fechanacimiento),
      per_genero: datos.per_genero ?? '',
      per_idestadocivil: datos.per_idestadocivil ?? '',
      per_fallecido: datos.per_fallecido === '1' ? true : false,
      per_esempresa: datos.per_esempresa === '1' ? true : false,
      per_descripcion: datos.per_descripcion,
      per_fecha_act: this.Fechas.fechaFormato(datos.per_fecha_act),
      per_fecha_desact: this.Fechas.fechaFormato(datos.per_fecha_desact),
      per_fecha_in: this.Fechas.fechaFormato(datos.per_fecha_in),
      per_fecha_mod: this.Fechas.fechaFormato(datos.per_fecha_mod),
      per_estado: datos.per_estado,
      per_id_ultima_gestion: datos.per_id_ultima_gestion,
      per_fecha_creacion:  this.Fechas.fechaActualCortaEnvio(datos.per_fecha_creacion),
      per_esactivo: datos.per_esactivo === '1' ? true : false,
    });
    this.esEmpresaSeleccionada = this.PersonaForms.get('per_esempresa')?.value;
    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetPersonaForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.visible = false;
    // this.FraccionDatos = 0;
    // this.DatosBienInmueble = [];
    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');
    // this.buscarPersona.patchValue('');

    this.TituloFormulario = '';

    this.ActDesControles(0);
  }
  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);

  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;

    ThIdentificacion.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this. ListaPersona.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}