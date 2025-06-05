import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ProvinciaI, CantonI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-cantones',
  templateUrl: './cantones.component.html',
  styleUrl: './cantones.component.css'
})
export class CantonesComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'cantones';
  }) as ResultadoMenuI; 
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Nombre',
    'Nombre Incompleto',
    'Codigo',
    'Codigo Incompleto',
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
    this.txtBusqueda.patchValue(this.txtBusqueda.value!.toUpperCase());
  } 

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaCanton: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaCanton = [];
      this.FraccionDatos = 0;
    }

    this.ListaCanton = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetCantonFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaCanton = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCanton.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCanton.length;
            this.FraccionarValores(this.ListaCanton, this.ConstanteFraccion);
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
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaCanton = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetCantonFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaCanton = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCanton.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCanton.length;
            this.FraccionarValores(this.ListaCanton, this.ConstanteFraccion);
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

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  ProvinciaList: ProvinciaI[] = [];
  ModoProvincia: Number = 0;
  ListarProvincia() {
    this.api
      .GetProvinciaFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ProvinciaList = tracks['data'];
        })
      )
      .subscribe();
  }

  /************************************** OPERACIONES DE OTROS FORMULARIOS  ******************************************************** */
  ProvinciaForms = new FormGroup({
    pro_id: new FormControl(0, Validators.required),
    pais_id: new FormControl(0, Validators.required),
    pro_nombre: new FormControl('', Validators.required),
    pro_codigo: new FormControl('', Validators.required),
    pro_fecha_act: new FormControl(this.Fechas.fecha()),
    pro_fecha_desact: new FormControl(this.Fechas.fecha()),
    pro_fecha_in: new FormControl(this.Fechas.fecha()),
    pro_fecha_mod: new FormControl(this.Fechas.fecha()),
    pro_esactivo: new FormControl(true),
  });
  
  ResetProvinciaForms() {
    this.ProvinciaForms.reset({
      pro_id: 0,
      pais_id: 0,
      pro_nombre: '',
      pro_codigo: '',
      pro_fecha_act: this.Fechas.fecha(),
      pro_fecha_desact: this.Fechas.fecha(),
      pro_fecha_in: this.Fechas.fecha(),
      pro_fecha_mod: this.Fechas.fecha(),
      pro_esactivo: true,
    });
  }

  VerProvincia(id: string) {
    this.ModoProvincia = 1;
    const resultado: ProvinciaI | undefined = this.ProvinciaList.find((elemento) => {
      return elemento.pro_id === Number(id);
    });
    
  if (resultado) {
    this.ProvinciaForms.patchValue({
      pro_nombre: resultado.pro_nombre,
      pro_codigo: resultado.pro_codigo,
      pro_esactivo: resultado.pro_esactivo === '1' ? true : false,
    
    });
  }
    (<HTMLElement>document.getElementById('AgregarProvincia')).classList.add(
      'modal--show'
    );
  }

  AgregarProvincia() {
    this.ProvinciaList = [];
    this.CantonForms.patchValue({
      pro_id: ''});
    (<HTMLElement>document.getElementById('AgregarProvincia')).classList.add(
      'modal--show'
    );
  }

  CerrarAgregarProvincia() {
    this.ModoProvincia = 0;
    this.ResetProvinciaForms();
    (<HTMLElement>(
      document.getElementById('AgregarProvincia')
    )).classList.remove('modal--show');
  }

  GuardarObjetoProvincia(datos: any) {
    datos.pro_id = Number(datos.pro_id);
    datos.pro_esactivo = datos.pro_esactivo.toString() === 'true' ? '1' : '0';
    this.api
      .PostProvincia(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarAgregarProvincia();
          } else {
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
          }
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          throw new Error(error);
        })
      )
      .subscribe();
  }
  
  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  CantonForms = new FormGroup({
    cant_id: new FormControl(0, Validators.required),
    pro_id: new FormControl('', Validators.required),
    cant_codigo: new FormControl('', Validators.required),
    cant_nombre: new FormControl('', Validators.required),
    cant_fecha_act: new FormControl(this.Fechas.fecha()),
    cant_fecha_desact: new FormControl(this.Fechas.fecha()),
    cant_fecha_in: new FormControl(this.Fechas.fecha()),
    cant_fecha_mod: new FormControl(this.Fechas.fecha()),
    cant_esactivo: new FormControl(true),
  });

  ResetCantonForms() {
    this.CantonForms.reset({
      cant_id: 0,
      pro_id: '',
      cant_codigo: '',
      cant_nombre: '',
      cant_fecha_act: this.Fechas.fecha(),
      cant_fecha_desact: this.Fechas.fecha(),
      cant_fecha_in: this.Fechas.fecha(),
      cant_fecha_mod: this.Fechas.fecha(),
      cant_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.CantonForms.get('cant_id')?.disable();
      this.CantonForms.get('pro_id')?.disable();
      this.CantonForms.get('cant_codigo')?.disable();
      this.CantonForms.get('cant_nombre')?.disable();
      this.CantonForms.get('cant_fecha_act')?.disable();
      this.CantonForms.get('cant_fecha_desact')?.disable();
      this.CantonForms.get('cant_fecha_in')?.disable();
      this.CantonForms.get('cant_fecha_mod')?.disable();
      this.CantonForms.get('cant_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.CantonForms.get('cant_id')?.enable();
      this.CantonForms.get('pro_id')?.enable();
      this.CantonForms.get('cant_nombre')?.enable();
      this.CantonForms.get('cant_codigo')?.enable();
      this.CantonForms.get('cant_fecha_act')?.enable();
      this.CantonForms.get('cant_fecha_desact')?.enable();
      this.CantonForms.get('cant_fecha_in')?.enable();
      this.CantonForms.get('cant_fecha_mod')?.enable();
      this.CantonForms.get('cant_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.CantonForms.get('pro_id')?.enable();
      this.CantonForms.get('cant_nombre')?.enable();
      this.CantonForms.get('cant_codigo')?.enable();
      this.CantonForms.get('cant_esactivo')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    datos.pro_id = Number(datos.pro_id);
    datos.cant_esactivo = datos.cant_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutCanton(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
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
        .PostCanton(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            } else {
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
  ActualizaEstado(elemento: CantonI) {
    elemento.cant_esactivo = (elemento.cant_esactivo == '1' ? 0 : 1).toString();
    this.api.PutCanton(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: CantonI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cant_esactivo = '3';
        this.api.PutCanton(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ListarProvincia();
    this.CantonForms.patchValue({
      cant_id: datos.cant_id,
      pro_id: datos.pro_id,
      cant_nombre: datos.cant_nombre,
      cant_codigo: datos.cant_codigo,
      cant_fecha_act: this.Fechas.fechaFormato(datos.cant_fecha_act),
      cant_fecha_desact: this.Fechas.fechaFormato(datos.cant_fecha_desact),
      cant_fecha_in: this.Fechas.fechaFormato(datos.cant_fecha_in),
      cant_fecha_mod: this.Fechas.fechaFormato(datos.cant_fecha_mod),
      cant_esactivo: datos.cant_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.ProvinciaList = [];
    this.ResetCantonForms();
    /************ variables de Contenido ********** */
    this.loading = false;

    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');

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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
  
  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaCanton.filter((elemento) => {
          return elemento.cant_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    ThNombre.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
