import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map, min } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { CorreoI, PersonaI, Tipo_CorreoI } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-correo',
  templateUrl: './correo.component.html',
  styleUrl: './correo.component.css'
})
export class CorreoComponent implements OnInit {
  constructor(
    private api: ApiService, 
    private alerta: Alertas, 
    public Fechas: Fechas,
    public validar: TipoDeTexto
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
    this.ListarPersonas()
    this.ListarTipoCorreos();
  }

  ListaCorreo: CorreoI[] = [];
  ListaPersonas:PersonaI[]=[];
  ListaTipos:Tipo_CorreoI[]=[];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'correo';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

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
  
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this. ListaCorreo = [];
      this.FraccionDatos = 0;
    }

    this.ListaCorreo = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetCorreoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this. ListaCorreo = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaCorreo.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this. ListaCorreo.length;
            this.FraccionarValores(
              this. ListaCorreo,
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

  ListarTipoCorreos()
  {
        this.ListaTipos = [];
        this.api
        .GetTipo_CorreoFracionado(this.FraccionDatos, this.RangoDatos)
        .pipe(
        map((tracks) => {
          this. ListaTipos = tracks['data'];
          //this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaTipos.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            // this.loading = false;
            // this.ContadorDatosGeneral = this. ListaCorreo.length;
            // this.FraccionarValores(
            //   this. ListaCorreo,
            //   this.ConstanteFraccion
            // );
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

  ListarPersonas()
  {
    this. ListaPersonas = [];
        this.api
        .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
        .pipe(
        map((tracks) => {
          this. ListaPersonas = tracks['data'];
         // this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaPersonas.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            // this.loading = false;
            // this.ContadorDatosGeneral = this. ListaCorreo.length;
            // this.FraccionarValores(
            //   this. ListaCorreo,
            //   this.ConstanteFraccion
            // );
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
    this. ListaCorreo = [];
    this.loading = true;

    this.api
      .GetCorreoFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaCorreo = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaCorreo.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this. ListaCorreo.length;
            this.FraccionarValores(
              this.ListaCorreo,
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
  CorreoForms = new FormGroup({
    cor_id: new FormControl( 0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    corr_tip_id: new FormControl(0, Validators.required),
    cor_mail: new FormControl('', Validators.required),
    cor_predeterminado: new FormControl(true),
    cor_descripcion: new FormControl(''),
    cor_fecha_act: new FormControl(this.Fechas.fecha()),
    cor_fecha_desact: new FormControl(this.Fechas.fecha()),
    cor_fecha_in: new FormControl(this.Fechas.fecha()),
    cor_fecha_mod: new FormControl(this.Fechas.fecha()),
    cor_esactivo: new FormControl(true),
    cor_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetCorreoForms() {
    this.CorreoForms.reset({
      cor_id: 0,
      per_id: 0,
      corr_tip_id: 0,
      cor_mail: '',
      cor_predeterminado: true,
      cor_descripcion: '',
      cor_fecha_act: this.Fechas.fecha(),
      cor_fecha_desact: this.Fechas.fecha(),
      cor_fecha_in: this.Fechas.fecha(),
      cor_fecha_mod: this.Fechas.fecha(),
      cor_esactivo: true,
      cor_origendatos: 'Gestion_Equifax',
    });
  }

  ActDesControles(num:number){
    if(num === 0){ //inactivos
      this.CorreoForms.get('cor_id')?.disable()
      this.CorreoForms.get('per_id')?.disable()
      this.CorreoForms.get('corr_tip_id')?.disable()
      this.CorreoForms.get('cor_mail')?.disable()
      this.CorreoForms.get('cor_predeterminado')?.disable()
      this.CorreoForms.get('cor_descripcion')?.disable()
      this.CorreoForms.get('cor_fecha_act')?.disable()
      this.CorreoForms.get('cor_fecha_desact')?.disable()
      this.CorreoForms.get('cor_fecha_in')?.disable()
      this.CorreoForms.get('cor_fecha_mod')?.disable()
      this.CorreoForms.get('cor_esactivo')?.disable()
      this.CorreoForms.get('cor_origendatos')?.disable();
    }
    if(num === 1){ //activos
      this.CorreoForms.get('cor_id')?.enable()
      this.CorreoForms.get('per_id')?.enable()
      this.CorreoForms.get('corr_tip_id')?.enable()
      this.CorreoForms.get('cor_mail')?.enable()
      this.CorreoForms.get('cor_predeterminado')?.enable()
      this.CorreoForms.get('cor_descripcion')?.enable()
      this.CorreoForms.get('cor_fecha_act')?.enable()
      this.CorreoForms.get('cor_fecha_desact')?.enable()
      this.CorreoForms.get('cor_fecha_in')?.enable()
      this.CorreoForms.get('cor_fecha_mod')?.enable()
      this.CorreoForms.get('cor_esactivo')?.enable()
      this.CorreoForms.get('cor_origendatos')?.enable();
    }
    if(num === 2){ //edicion
      this.CorreoForms.get('per_id')?.enable()
      this.CorreoForms.get('corr_tip_id')?.enable()
      this.CorreoForms.get('cor_mail')?.enable()
      this.CorreoForms.get('cor_predeterminado')?.enable()
      this.CorreoForms.get('cor_descripcion')?.enable()
      this.CorreoForms.get('cor_esactivo')?.enable()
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
    datos.per_id=Number(datos.per_id);
    datos.corr_tip_id=Number(datos.corr_tip_id);

    datos.cor_esactivo =datos.cor_esactivo.toString() === 'true' ? '1' : '0';

    datos.cor_predeterminado=datos.cor_predeterminado.toString() === 'true' ? '1' : '0';


    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutCorreo(datos)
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
        .PostCorreo(datos)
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
            else{
              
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
  ActualizaEstado(elemento: CorreoI) {
    elemento.cor_esactivo = (
      elemento.cor_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutCorreo(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento:CorreoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cor_esactivo = '3';
        this.api.PutCorreo(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    console.log(datos);
    this.CorreoForms.patchValue({
      cor_id: datos.cor_id,
      per_id: datos.per_id,
      corr_tip_id: datos.corr_tip_id,
      cor_mail: datos.cor_mail,
      cor_descripcion: datos.cor_descripcion,
      cor_predeterminado: datos.cor_predeterminado === '1' ? true : false,
      cor_fecha_act: this.Fechas.fechaFormato(datos.cor_fecha_act),
      cor_fecha_desact: this.Fechas.fechaFormato(datos.cor_fecha_desact),
      cor_fecha_in: this.Fechas.fechaFormato(datos.cor_fecha_in),
      cor_fecha_mod: this.Fechas.fechaFormato(datos.cor_fecha_mod),
      cor_esactivo: datos.cor_esactivo === '1' ? true : false,
      cor_origendatos: datos.cor_origendatos
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetCorreoForms();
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
        const resultado = this. ListaCorreo.filter((elemento) => {
          return elemento.cor_descripcion.includes(nombre.toUpperCase());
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
